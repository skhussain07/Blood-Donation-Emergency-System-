import React, { useContext, useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Badge, Table, Alert, Tab, Tabs } from 'react-bootstrap';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import EmergencyMap from '../components/EmergencyMap';
import ChatWindow from '../components/ChatWindow';
import axios from 'axios';

const Dashboard = () => {
  const { user, token } = useContext(AuthContext);
  const { incomingRequests } = useContext(SocketContext);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // State for Patient
  const [patientRequests, setPatientRequests] = useState([]);
  const [bloodNeeded, setBloodNeeded] = useState('A+');
  const [unitsNeeded, setUnitsNeeded] = useState(1);
  const [urgency, setUrgency] = useState('High');
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalLat, setHospitalLat] = useState('');
  const [hospitalLng, setHospitalLng] = useState('');
  const [hospitalAddress, setHospitalAddress] = useState('');
  const [selectedActiveRequest, setSelectedActiveRequest] = useState(null); // Active patient coordination

  // State for Donor
  const [donorPendingRequests, setDonorPendingRequests] = useState([]);
  const [donorActiveRequest, setDonorActiveRequest] = useState(null);

  // Global loading
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  // Fetch data
  const fetchData = async () => {
    if (!token || !user) return;
    setLoading(true);
    setActionError('');
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      if (user.role === 'patient') {
        const res = await axios.get(`${API_URL}/api/requests/patient-dashboard`, config);
        if (res.data.success) {
          setPatientRequests(res.data.data);
          
          // Select the first accepted request as active coordinate, or fallback to first pending
          const active = res.data.data.find(r => r.status === 'Accepted');
          setSelectedActiveRequest(active || res.data.data[0] || null);
        }
      } else {
        const res = await axios.get(`${API_URL}/api/requests/donor-dashboard`, config);
        if (res.data.success) {
          setDonorActiveRequest(res.data.data.activeRequest);
          setDonorPendingRequests(res.data.data.pendingRequests);
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error.message);
      setActionError('Failed to synchronize dashboard state.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, token]);

  // Synchronize when socket context pings alerts
  useEffect(() => {
    if (user?.role === 'donor' && incomingRequests.length > 0) {
      // Append or refetch pending
      fetchData();
    }
  }, [incomingRequests]);

  // Patient: Auto-fill coordinates
  const handleAutoFillCoordinates = () => {
    if (user?.location?.coordinates) {
      setHospitalLat(user.location.coordinates[1]);
      setHospitalLng(user.location.coordinates[0]);
      setHospitalAddress(user.location.address || 'User profile address');
    }
  };

  // Patient: Submit Emergency Request
  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!hospitalLat || !hospitalLng) {
      setActionError('Hospital location coordinates are required.');
      return;
    }

    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const payload = {
        bloodType: bloodNeeded,
        unitsRequired: unitsNeeded,
        urgency,
        hospitalName,
        location: {
          coordinates: [Number(hospitalLng), Number(hospitalLat)],
          address: hospitalAddress
        }
      };

      const res = await axios.post(`${API_URL}/api/requests`, payload, config);
      if (res.data.success) {
        // Reset form
        setHospitalName('');
        setHospitalLat('');
        setHospitalLng('');
        setHospitalAddress('');
        fetchData();
      }
    } catch (error) {
      setActionError(error.response?.data?.message || 'Error triggering emergency request.');
    } finally {
      setLoading(false);
    }
  };

  // Patient/Donor: Update status (Fulfilled, Cancelled)
  const handleUpdateStatus = async (requestId, nextStatus) => {
    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.put(`${API_URL}/api/requests/${requestId}/status`, { status: nextStatus }, config);
      if (res.data.success) {
        fetchData();
      }
    } catch (error) {
      setActionError(error.response?.data?.message || 'Error updating status.');
    } finally {
      setLoading(false);
    }
  };

  // Donor: Accept a request
  const handleAcceptRequest = async (requestId) => {
    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.put(`${API_URL}/api/requests/${requestId}/accept`, {}, config);
      if (res.data.success) {
        fetchData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error accepting request.');
    } finally {
      setLoading(false);
    }
  };

  // Custom styling mappings
  const getUrgencyBadge = (level) => {
    switch (level) {
      case 'Critical': return <Badge bg="danger" className="text-white">CRITICAL</Badge>;
      case 'High': return <Badge bg="warning" className="text-dark">HIGH</Badge>;
      case 'Medium': return <Badge bg="info" className="text-dark">MEDIUM</Badge>;
      default: return <Badge bg="secondary">LOW</Badge>;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted': return <Badge bg="info" className="text-dark">ACCEPTED & ROUTING</Badge>;
      case 'Fulfilled': return <Badge bg="success" className="text-white">FULFILLED</Badge>;
      case 'Cancelled': return <Badge bg="light" className="text-dark">CANCELLED</Badge>;
      default: return <Badge bg="warning" className="text-dark">PENDING DONORS</Badge>;
    }
  };

  return (
    <Container className="py-4">
      {actionError && (
        <Alert variant="danger" className="bg-danger bg-opacity-10 border-danger border-opacity-25 text-danger mb-4">
          {actionError}
        </Alert>
      )}

      {user?.role === 'patient' ? (
        /* PATIENT DASHBOARD */
        <Row className="g-4">
          {/* Create request card */}
          <Col lg={4}>
            <Card className="glass-card border-0 p-3 h-100">
              <Card.Body>
                <h4 className="fw-bold mb-3 text-gradient-red">Trigger Emergency</h4>
                <p className="text-muted-custom mb-4" style={{ fontSize: '0.85rem' }}>
                  Provide emergency details. Active blood donors in a 15km radius will be pinged instantly.
                </p>
                <Form onSubmit={handleCreateRequest}>
                  <Form.Group className="mb-3" controlId="patientBlood">
                    <Form.Label className="text-muted-custom mb-1" style={{ fontSize: '0.85rem' }}>Blood Type Needed</Form.Label>
                    <Form.Select
                      className="form-control-custom form-select-custom"
                      value={bloodNeeded}
                      onChange={(e) => setBloodNeeded(e.target.value)}
                    >
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Row>
                    <Col xs={6}>
                      <Form.Group className="mb-3" controlId="patientUnits">
                        <Form.Label className="text-muted-custom mb-1" style={{ fontSize: '0.85rem' }}>Units Needed</Form.Label>
                        <Form.Control
                          type="number"
                          min="1"
                          required
                          className="form-control-custom"
                          value={unitsNeeded}
                          onChange={(e) => setUnitsNeeded(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                    <Col xs={6}>
                      <Form.Group className="mb-3" controlId="patientUrgency">
                        <Form.Label className="text-muted-custom mb-1" style={{ fontSize: '0.85rem' }}>Urgency Level</Form.Label>
                        <Form.Select
                          className="form-control-custom form-select-custom"
                          value={urgency}
                          onChange={(e) => setUrgency(e.target.value)}
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3" controlId="patientHospital">
                    <Form.Label className="text-muted-custom mb-1" style={{ fontSize: '0.85rem' }}>Hospital / Clinic Name</Form.Label>
                    <Form.Control
                      type="text"
                      required
                      placeholder="e.g. Care Hospital, Nampally"
                      className="form-control-custom"
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                    />
                  </Form.Group>

                  {/* Hospital Coordinates */}
                  <div className="border border-secondary border-opacity-25 rounded-3 p-3 mb-3 bg-black bg-opacity-20">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="fw-semibold text-white" style={{ fontSize: '0.8rem' }}>Hospital Coordinates</span>
                      <Button
                        type="button"
                        variant="link"
                        className="text-info p-0 text-decoration-none"
                        style={{ fontSize: '0.75rem' }}
                        onClick={handleAutoFillCoordinates}
                      >
                        Auto-fill My Coordinates
                      </Button>
                    </div>

                    <Row>
                      <Col xs={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="text-muted-custom mb-0" style={{ fontSize: '0.7rem' }}>Lat</Form.Label>
                          <Form.Control
                            type="number"
                            step="any"
                            required
                            className="form-control-custom py-1"
                            value={hospitalLat}
                            onChange={(e) => setHospitalLat(e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                      <Col xs={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="text-muted-custom mb-0" style={{ fontSize: '0.7rem' }}>Lng</Form.Label>
                          <Form.Control
                            type="number"
                            step="any"
                            required
                            className="form-control-custom py-1"
                            value={hospitalLng}
                            onChange={(e) => setHospitalLng(e.target.value)}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mt-1">
                      <Form.Label className="text-muted-custom mb-0" style={{ fontSize: '0.7rem' }}>Address Label</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Nampally, Hyderabad"
                        className="form-control-custom py-1"
                        value={hospitalAddress}
                        onChange={(e) => setHospitalAddress(e.target.value)}
                      />
                    </Form.Group>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="btn-emergency w-100 py-2.5"
                    style={{ display: 'block' }}
                  >
                    🚀 Ping Available Donors
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          {/* Map and Active coordination panel */}
          <Col lg={8}>
            <Row className="g-4 h-100">
              <Col xs={12} className="h-50" style={{ minHeight: '320px' }}>
                <Card className="glass-card border-0 p-3 h-100">
                  <h5 className="fw-bold mb-2">Live Radar Map</h5>
                  <div className="flex-grow-1 position-relative" style={{ height: '85%' }}>
                    <EmergencyMap
                      userLocation={user.location}
                      activeRequestLocation={selectedActiveRequest?.location}
                      otherLocations={
                        selectedActiveRequest?.acceptedBy 
                          ? [{ ...selectedActiveRequest.acceptedBy, role: 'donor' }] 
                          : []
                      }
                      markerType="patient"
                    />
                  </div>
                </Card>
              </Col>

              <Col xs={12} className="h-50">
                <Row className="g-3 h-100">
                  {/* Left: Active request history */}
                  <Col md={7}>
                    <Card className="glass-card border-0 p-3 h-100" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                      <h5 className="fw-bold mb-3">Your Emergency Requests</h5>
                      {patientRequests.length === 0 ? (
                        <div className="text-center text-muted-custom my-auto">
                          You haven't initiated any requests yet.
                        </div>
                      ) : (
                        <Table responsive hover variant="dark" className="align-middle border-0 m-0">
                          <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                              <th>Blood</th>
                              <th>Hospital</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {patientRequests.map((request) => (
                              <tr
                                key={request._id}
                                onClick={() => setSelectedActiveRequest(request)}
                                style={{
                                  cursor: 'pointer',
                                  background: selectedActiveRequest?._id === request._id ? 'rgba(255,51,85,0.08)' : 'transparent'
                                }}
                              >
                                <td className="fw-bold text-danger">{request.bloodType}</td>
                                <td>{request.hospitalName}</td>
                                <td>{getStatusBadge(request.status)}</td>
                                <td>
                                  {request.status === 'Accepted' && (
                                    <div className="d-flex gap-1">
                                      <Button
                                        size="sm"
                                        variant="success"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleUpdateStatus(request._id, 'Fulfilled');
                                        }}
                                        style={{ fontSize: '0.7rem', padding: '2px 6px' }}
                                      >
                                        Fulfill
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline-secondary"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleUpdateStatus(request._id, 'Cancelled');
                                        }}
                                        style={{ fontSize: '0.7rem', padding: '2px 6px' }}
                                      >
                                        Cancel
                                      </Button>
                                    </div>
                                  )}
                                  {request.status === 'Pending' && (
                                    <Button
                                      size="sm"
                                      variant="outline-danger"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleUpdateStatus(request._id, 'Cancelled');
                                      }}
                                      style={{ fontSize: '0.7rem', padding: '2px 6px' }}
                                    >
                                      Cancel
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      )}
                    </Card>
                  </Col>

                  {/* Right: Coordination Chat */}
                  <Col md={5}>
                    {selectedActiveRequest && selectedActiveRequest.status === 'Accepted' && selectedActiveRequest.acceptedBy ? (
                      <ChatWindow
                        requestId={selectedActiveRequest._id}
                        recipientId={selectedActiveRequest.acceptedBy._id}
                        recipientName={selectedActiveRequest.acceptedBy.name}
                      />
                    ) : (
                      <Card className="glass-card border-0 p-3 h-100 text-center d-flex align-items-center justify-content-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="rgba(255,255,255,0.15)">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <h6 className="mt-2" style={{ color: '#fff' }}>No Active Coordination</h6>
                        <p className="text-muted-custom" style={{ fontSize: '0.75rem' }}>
                          Select an accepted request to open coordinate chat with the donor.
                        </p>
                      </Card>
                    )}
                  </Col>
                </Row>
              </Col>
            </Row>
          </Col>
        </Row>
      ) : (
        /* DONOR DASHBOARD */
        <Row className="g-4">
          {/* Active coordinate panel */}
          <Col lg={4}>
            {donorActiveRequest ? (
              <Card className="glass-card border-0 p-3 h-100 alert-flash">
                <Card.Body className="d-flex flex-column h-100">
                  <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                    <h5 className="fw-bold mb-0 text-danger">⚠️ Active Response</h5>
                    <Badge bg="danger">ROUTING</Badge>
                  </div>

                  <div className="mb-4">
                    <span className="text-muted-custom" style={{ fontSize: '0.8rem' }}>Patient Name</span>
                    <h6 className="fw-bold mb-2 text-white">{donorActiveRequest.patient?.name}</h6>
                    
                    <span className="text-muted-custom" style={{ fontSize: '0.8rem' }}>Hospital Destination</span>
                    <h6 className="fw-bold mb-2 text-white">{donorActiveRequest.hospitalName}</h6>

                    <span className="text-muted-custom" style={{ fontSize: '0.8rem' }}>Required Blood</span>
                    <h6 className="fw-bold text-danger mb-2">{donorActiveRequest.bloodType} (Units: {donorActiveRequest.unitsRequired})</h6>

                    <span className="text-muted-custom" style={{ fontSize: '0.8rem' }}>Patient Contact</span>
                    <h6 className="fw-bold text-white mb-2">{donorActiveRequest.patient?.phone}</h6>

                    <span className="text-muted-custom" style={{ fontSize: '0.8rem' }}>Hospital Address</span>
                    <p className="text-white-50 mb-0" style={{ fontSize: '0.85rem' }}>{donorActiveRequest.location?.address}</p>
                  </div>

                  <div className="d-flex gap-2 mt-auto pt-3">
                    <Button
                      variant="success"
                      className="flex-grow-1"
                      onClick={() => handleUpdateStatus(donorActiveRequest._id, 'Fulfilled')}
                    >
                      Confirm Fulfilled
                    </Button>
                    <Button
                      variant="outline-light"
                      className="px-3"
                      onClick={() => handleUpdateStatus(donorActiveRequest._id, 'Cancelled')}
                    >
                      Abort
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            ) : (
              <Card className="glass-card border-0 p-3 h-100">
                <Card.Body className="d-flex flex-column h-100">
                  <h4 className="fw-bold mb-3 text-gradient-cyan">Emergency Pool</h4>
                  <p className="text-muted-custom mb-4" style={{ fontSize: '0.85rem' }}>
                    Assign coordinates. Keep availability status checked. Match alerts show up here.
                  </p>

                  <h6 className="fw-semibold mb-3 text-white border-bottom pb-2">Nearby Pending Alerts</h6>
                  
                  {donorPendingRequests.length === 0 ? (
                    <div className="text-center text-muted-custom my-auto">
                      🌐 Scanning for matching blood alerts in 15km...
                    </div>
                  ) : (
                    <div style={{ maxHeight: '250px', overflowY: 'auto' }} className="d-flex flex-column gap-2">
                      {donorPendingRequests.map((request) => (
                        <div key={request._id} className="p-3 rounded-3" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="fw-bold text-danger">{request.bloodType} Needed</span>
                            {getUrgencyBadge(request.urgency)}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            Hospital: <strong>{request.hospitalName}</strong><br />
                            Address: {request.location?.address || 'coordinates'}<br />
                            Units: {request.unitsRequired}
                          </div>
                          <Button
                            size="sm"
                            className="btn-cyan w-100 mt-3 py-1.5"
                            onClick={() => handleAcceptRequest(request._id)}
                          >
                            Accept & Direct
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            )}
          </Col>

          {/* Map and Chat grid */}
          <Col lg={8}>
            <Row className="g-4 h-100">
              <Col xs={12} className="h-50" style={{ minHeight: '320px' }}>
                <Card className="glass-card border-0 p-3 h-100">
                  <h5 className="fw-bold mb-2">Response Navigation Map</h5>
                  <div className="flex-grow-1 position-relative" style={{ height: '85%' }}>
                    <EmergencyMap
                      userLocation={user.location}
                      activeRequestLocation={donorActiveRequest?.location}
                      otherLocations={
                        donorActiveRequest?.patient
                          ? [{ ...donorActiveRequest.patient, role: 'patient', location: donorActiveRequest.location }]
                          : []
                      }
                      markerType="donor"
                    />
                  </div>
                </Card>
              </Col>

              <Col xs={12} className="h-50">
                {donorActiveRequest ? (
                  <ChatWindow
                    requestId={donorActiveRequest._id}
                    recipientId={donorActiveRequest.patient?._id}
                    recipientName={donorActiveRequest.patient?.name}
                  />
                ) : (
                  <Card className="glass-card border-0 p-3 h-100 text-center d-flex align-items-center justify-content-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="rgba(255,255,255,0.15)">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <h6 className="mt-2" style={{ color: '#fff' }}>Chat Room Locked</h6>
                    <p className="text-muted-custom" style={{ fontSize: '0.75rem' }}>
                      Accept an emergency request from the left list to unlock routing coordination chat.
                    </p>
                  </Card>
                )}
              </Col>
            </Row>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Dashboard;
