const BloodRequest = require('../models/BloodRequest');
const User = require('../models/User');
const { getIo, getSocketIdByUserId } = require('../config/socket');

// @desc    Create a blood emergency request and notify nearby matching donors
// @route   POST /api/requests
// @access  Private
exports.createRequest = async (req, res) => {
  const { bloodType, unitsRequired, urgency, hospitalName, location } = req.body;

  try {
    if (!location || !location.coordinates || location.coordinates.length !== 2) {
      return res.status(400).json({ success: false, message: 'Please provide valid hospital coordinates [longitude, latitude]' });
    }

    const bloodRequest = await BloodRequest.create({
      patient: req.user._id,
      bloodType,
      unitsRequired: unitsRequired || 1,
      urgency: urgency || 'Medium',
      hospitalName,
      location: {
        type: 'Point',
        coordinates: [Number(location.coordinates[0]), Number(location.coordinates[1])],
        address: location.address || ''
      }
    });

    // Find nearby matching available donors within 15km
    const matchingDonors = await User.find({
      role: 'donor',
      isAvailable: true,
      bloodType: bloodType,
      _id: { $ne: req.user._id },
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [Number(location.coordinates[0]), Number(location.coordinates[1])]
          },
          $maxDistance: 15000 // 15km in meters
        }
      }
    });

    // Notify matching donors via Socket.io
    const io = getIo();
    matchingDonors.forEach((donor) => {
      const socketId = getSocketIdByUserId(donor._id);
      if (socketId) {
        io.to(socketId).emit('emergency-request', {
          _id: bloodRequest._id,
          bloodType: bloodRequest.bloodType,
          unitsRequired: bloodRequest.unitsRequired,
          urgency: bloodRequest.urgency,
          hospitalName: bloodRequest.hospitalName,
          location: bloodRequest.location,
          patientName: req.user.name,
          patientPhone: req.user.phone,
          createdAt: bloodRequest.createdAt
        });
      }
    });

    res.status(201).json({
      success: true,
      data: bloodRequest,
      notifiedDonorsCount: matchingDonors.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get donor's eligible pending requests (matching blood type and within 15km) and active accepted request
// @route   GET /api/requests/donor-dashboard
// @access  Private
exports.getDonorDashboardRequests = async (req, res) => {
  try {
    // 1. Get request currently accepted by this donor (active coordination)
    const activeRequest = await BloodRequest.findOne({
      acceptedBy: req.user._id,
      status: 'Accepted'
    }).populate('patient', 'name phone email');

    // 2. Find eligible pending requests (matching blood type, within 15km, status Pending)
    const pendingRequests = await BloodRequest.find({
      status: 'Pending',
      bloodType: req.user.bloodType,
      patient: { $ne: req.user._id },
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: req.user.location.coordinates
          },
          $maxDistance: 15000 // 15km
        }
      }
    }).populate('patient', 'name phone');

    res.json({
      success: true,
      data: {
        activeRequest,
        pendingRequests
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get requester's blood requests
// @route   GET /api/requests/patient-dashboard
// @access  Private
exports.getPatientDashboardRequests = async (req, res) => {
  try {
    const requests = await BloodRequest.find({ patient: req.user._id })
      .populate('acceptedBy', 'name phone email location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Accept a blood request
// @route   PUT /api/requests/:id/accept
// @access  Private
exports.acceptRequest = async (req, res) => {
  try {
    let bloodRequest = await BloodRequest.findById(req.params.id);

    if (!bloodRequest) {
      return res.status(404).json({ success: false, message: 'Blood request not found' });
    }

    if (bloodRequest.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Request is already accepted, completed or cancelled' });
    }

    // Check if donor already has an active accepted request
    const existingActive = await BloodRequest.findOne({
      acceptedBy: req.user._id,
      status: 'Accepted'
    });

    if (existingActive) {
      return res.status(400).json({ success: false, message: 'You already have an active request accepted. Please complete or cancel it first.' });
    }

    bloodRequest.status = 'Accepted';
    bloodRequest.acceptedBy = req.user._id;
    await bloodRequest.save();

    bloodRequest = await BloodRequest.findById(bloodRequest._id)
      .populate('patient', 'name phone')
      .populate('acceptedBy', 'name phone email location');

    // Notify patient/requester via Socket.io
    const io = getIo();
    const patientSocketId = getSocketIdByUserId(bloodRequest.patient._id);
    if (patientSocketId) {
      io.to(patientSocketId).emit('request-accepted', {
        requestId: bloodRequest._id,
        donorName: req.user.name,
        donorPhone: req.user.phone,
        donorEmail: req.user.email,
        donorLocation: req.user.location
      });
    }

    res.json({
      success: true,
      data: bloodRequest
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update request status (Fulfilled, Cancelled)
// @route   PUT /api/requests/:id/status
// @access  Private
exports.updateRequestStatus = async (req, res) => {
  const { status } = req.body;

  if (!['Fulfilled', 'Cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status update. Use Fulfilled or Cancelled.' });
  }

  try {
    const bloodRequest = await BloodRequest.findById(req.params.id);

    if (!bloodRequest) {
      return res.status(404).json({ success: false, message: 'Blood request not found' });
    }

    // Only the patient who requested or the accepted donor can change status
    const isPatient = bloodRequest.patient.toString() === req.user._id.toString();
    const isDonor = bloodRequest.acceptedBy && bloodRequest.acceptedBy.toString() === req.user._id.toString();

    if (!isPatient && !isDonor) {
      return res.status(401).json({ success: false, message: 'Not authorized to change this request status' });
    }

    bloodRequest.status = status;
    await bloodRequest.save();

    // Notify other party via socket
    const io = getIo();
    const otherUserId = isPatient ? bloodRequest.acceptedBy : bloodRequest.patient;
    if (otherUserId) {
      const otherSocketId = getSocketIdByUserId(otherUserId);
      if (otherSocketId) {
        io.to(otherSocketId).emit('request-status-updated', {
          requestId: bloodRequest._id,
          status
        });
      }
    }

    res.json({
      success: true,
      data: bloodRequest
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single request detail
// @route   GET /api/requests/:id
// @access  Private
exports.getRequestDetails = async (req, res) => {
  try {
    const bloodRequest = await BloodRequest.findById(req.params.id)
      .populate('patient', 'name phone email location')
      .populate('acceptedBy', 'name phone email location');

    if (!bloodRequest) {
      return res.status(404).json({ success: false, message: 'Blood request not found' });
    }

    res.json({
      success: true,
      data: bloodRequest
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
