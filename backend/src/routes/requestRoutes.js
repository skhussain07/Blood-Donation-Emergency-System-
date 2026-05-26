const express = require('express');
const router = express.Router();
const {
  createRequest,
  getDonorDashboardRequests,
  getPatientDashboardRequests,
  acceptRequest,
  updateRequestStatus,
  getRequestDetails
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected by Auth Middleware
router.use(protect);

router.post('/', createRequest);
router.get('/donor-dashboard', getDonorDashboardRequests);
router.get('/patient-dashboard', getPatientDashboardRequests);
router.get('/:id', getRequestDetails);
router.put('/:id/accept', acceptRequest);
router.put('/:id/status', updateRequestStatus);

module.exports = router;
