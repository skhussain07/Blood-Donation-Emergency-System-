import React, { useContext } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="py-5">
      {/* Hero Section */}
      <Container className="mb-5">
        <Row className="align-items-center py-5">
          <Col lg={7} className="mb-4 mb-lg-0 text-center text-lg-start">
            <div className="network-tag">
              <span className="pulse-dot"></span>
              Real-time Blood Donation Network
            </div>
            <h1 className="display-4 fw-extrabold mb-3" style={{ lineHeight: 1.15 }}>
              Connecting Donors & Patients <br />
              <span className="text-gradient-red">During Emergencies</span>
            </h1>
            <p className="lead text-muted-custom mb-4" style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>
              We instantly connect medical centers and patients with nearby matching donors, 
              streamlining critical communication and routing aid exactly when every second counts.
            </p>
            <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start">
              {user ? (
                <Link to="/dashboard" className="btn-emergency btn-lg text-decoration-none">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-emergency btn-lg text-decoration-none">
                    Register as Donor
                  </Link>
                  <Link to="/login" className="btn-glass btn-lg text-decoration-none">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </Col>
        </Row>
      </Container>

      {/* How It Works Section */}
      <Container className="py-4">
        <div className="text-center mb-5">
          <h2 className="fw-bold mb-2">How It Works</h2>
          <p className="text-muted-custom">Three simple steps to coordinate life-saving matches during emergencies.</p>
        </div>

        <Row className="g-4">
          {/* Step 1 */}
          <Col md={4}>
            <Card className="glass-card h-100 border-0 p-3 text-center">
              <Card.Body className="d-flex flex-column align-items-center">
                <div 
                  className="mb-4 d-flex align-items-center justify-content-center"
                  style={{ width: '60px', height: '60px', borderRadius: '14px', background: 'rgba(255, 0, 0, 0.06)', color: '#ff0000' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <Card.Title className="h5 fw-bold mb-2">1. Join the Registry</Card.Title>
                <Card.Text className="text-muted-custom small mb-0">
                  Create a profile specifying your location, availability, and blood type. Toggle your active status to receive critical alerts.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>

          {/* Step 2 */}
          <Col md={4}>
            <Card className="glass-card h-100 border-0 p-3 text-center">
              <Card.Body className="d-flex flex-column align-items-center">
                <div 
                  className="mb-4 d-flex align-items-center justify-content-center"
                  style={{ width: '60px', height: '60px', borderRadius: '14px', background: 'rgba(255, 0, 0, 0.06)', color: '#ff0000' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <Card.Title className="h5 fw-bold mb-2">2. Trigger Emergency Alerts</Card.Title>
                <Card.Text className="text-muted-custom small mb-0">
                  Patients create requests with hospital locations. Nearby matching active donors are pinged instantly via web sockets.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>

          {/* Step 3 */}
          <Col md={4}>
            <Card className="glass-card h-100 border-0 p-3 text-center">
              <Card.Body className="d-flex flex-column align-items-center">
                <div 
                  className="mb-4 d-flex align-items-center justify-content-center"
                  style={{ width: '60px', height: '60px', borderRadius: '14px', background: 'rgba(255, 0, 0, 0.06)', color: '#ff0000' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <Card.Title className="h5 fw-bold mb-2">3. Accept & Coordinate</Card.Title>
                <Card.Text className="text-muted-custom small mb-0">
                  Once a donor accepts, a private chat channel opens. Map markers update with locations to guide routing directly to the hospital.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Home;
