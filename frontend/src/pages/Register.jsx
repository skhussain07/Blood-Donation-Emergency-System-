import React, { useState, useContext, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const { register, user } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodType, setBloodType] = useState('A+');
  const [role, setRole] = useState('donor');
  const [longitude, setLongitude] = useState('');
  const [latitude, setLatitude] = useState('');
  const [address, setAddress] = useState('');

  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGetLocation = () => {
    setGeoLoading(true);
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      setGeoLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLongitude(position.coords.longitude.toFixed(6));
        setLatitude(position.coords.latitude.toFixed(6));
        setAddress('Current GPS Coordinates');
        setGeoLoading(false);
      },
      (error) => {
        // Fallback to mock coordinates for quick testing
        console.warn('Geolocation error:', error);
        setLongitude('78.4867'); // Hyderabad longitude
        setLatitude('17.3850');  // Hyderabad latitude
        setAddress('Hyderabad, TS (Mock GPS)');
        setGeoError('GPS denied. Filled in mock coordinates (Hyderabad) for testing.');
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    if (!longitude || !latitude) {
      setErrorMessage('Please capture or fill in your location coordinates.');
      setLoading(false);
      return;
    }

    const userData = {
      name,
      email,
      password,
      bloodType,
      phone,
      role,
      location: {
        coordinates: [Number(longitude), Number(latitude)],
        address: address || 'Not specified'
      }
    };

    const result = await register(userData);
    setLoading(false);

    if (result && result.success) {
      navigate('/dashboard');
    } else {
      setErrorMessage(result?.message || 'Registration failed.');
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="glass-card border-0 p-4">
            <Card.Body>
              <div className="text-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="44"
                  height="44"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="text-danger mb-2"
                  style={{ filter: 'drop-shadow(0 0 10px rgba(255,51,85,0.5))' }}
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <h3 className="fw-bold">Create Account</h3>
                <p className="text-muted-custom" style={{ fontSize: '0.9rem' }}>
                  Register to donor pool or request blood during emergencies
                </p>
              </div>

              {errorMessage && (
                <Alert variant="danger" className="bg-danger bg-opacity-10 border-danger border-opacity-25 text-danger py-2 px-3 mb-4 rounded-3" style={{ fontSize: '0.9rem' }}>
                  {errorMessage}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="formName">
                      <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                        Full Name
                      </Form.Label>
                      <Form.Control
                        type="text"
                        required
                        placeholder="John Doe"
                        className="form-control-custom"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="formEmail">
                      <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                        Email Address
                      </Form.Label>
                      <Form.Control
                        type="email"
                        required
                        placeholder="john@example.com"
                        className="form-control-custom"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="formPassword">
                      <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                        Password
                      </Form.Label>
                      <Form.Control
                        type="password"
                        required
                        placeholder="Min 6 characters"
                        className="form-control-custom"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="formPhone">
                      <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                        Phone Number
                      </Form.Label>
                      <Form.Control
                        type="text"
                        required
                        placeholder="+1234567890"
                        className="form-control-custom"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="formBloodType">
                      <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                        Blood Type
                      </Form.Label>
                      <Form.Select
                        className="form-control-custom form-select-custom"
                        value={bloodType}
                        onChange={(e) => setBloodType(e.target.value)}
                      >
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3" controlId="formRole">
                      <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                        Account Role
                      </Form.Label>
                      <Form.Select
                        className="form-control-custom form-select-custom"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                      >
                        <option value="donor">Donor (Can offer blood)</option>
                        <option value="patient">Patient (Needs blood / hospital admin)</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Location Section */}
                <div className="border border-secondary border-opacity-25 rounded-3 p-3 my-4 bg-black bg-opacity-20">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="fw-bold" style={{ fontSize: '0.9rem', color: '#fff' }}>Geospatial Location</span>
                    <Button
                      type="button"
                      variant="outline-info"
                      size="sm"
                      disabled={geoLoading}
                      onClick={handleGetLocation}
                      style={{ fontSize: '0.75rem', borderRadius: '6px' }}
                    >
                      {geoLoading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-1" />
                          Locating...
                        </>
                      ) : (
                        '📍 Get GPS Coordinates'
                      )}
                    </Button>
                  </div>

                  {geoError && (
                    <div className="text-warning mb-3" style={{ fontSize: '0.8rem' }}>
                      ⚠️ {geoError}
                    </div>
                  )}

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-2" controlId="formLat">
                        <Form.Label className="text-muted-custom mb-0" style={{ fontSize: '0.75rem' }}>Latitude</Form.Label>
                        <Form.Control
                          type="number"
                          step="any"
                          required
                          placeholder="e.g. 17.3850"
                          className="form-control-custom py-1.5"
                          value={latitude}
                          onChange={(e) => setLatitude(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2" controlId="formLng">
                        <Form.Label className="text-muted-custom mb-0" style={{ fontSize: '0.75rem' }}>Longitude</Form.Label>
                        <Form.Control
                          type="number"
                          step="any"
                          required
                          placeholder="e.g. 78.4867"
                          className="form-control-custom py-1.5"
                          value={longitude}
                          onChange={(e) => setLongitude(e.target.value)}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mt-2" controlId="formAddress">
                    <Form.Label className="text-muted-custom mb-0" style={{ fontSize: '0.75rem' }}>Address Label</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g. Apollo Hospital, Jubilee Hills"
                      className="form-control-custom py-1.5"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </Form.Group>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="btn-emergency w-100 py-2.5 mt-2"
                  style={{ display: 'block' }}
                >
                  {loading ? 'Creating Account...' : 'Register'}
                </Button>
              </Form>

              <div className="text-center mt-4">
                <span className="text-muted-custom" style={{ fontSize: '0.85rem' }}>
                  Already have an account?{' '}
                  <Link to="/login" className="text-danger fw-semibold" style={{ textDecoration: 'none' }}>
                    Sign In
                  </Link>
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;
