import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';

const AppNavbar = () => {
  const { user, logout, updateAvailability } = useContext(AuthContext);
  const { incomingRequests } = useContext(SocketContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleToggle = async (e) => {
    await updateAvailability(e.target.checked);
  };

  return (
    <Navbar expand="lg" variant="dark" className="navbar-custom">
      <Container>
        {/* Brand Logo Header - Pure droplet symbol with glow effect */}
        <Navbar.Brand as={Link} to="/" className="navbar-brand-logo">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="text-danger"
            style={{ filter: 'drop-shadow(0 0 6px rgba(255,0,0,0.6))' }}
          >
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="appNavbarContent" className="border-0" />

        <Navbar.Collapse id="appNavbarContent">
          <Nav className="ms-auto align-items-center">
            <Nav.Link as={Link} to="/" className={`navbar-link-item ${location.pathname === '/' ? 'active' : ''}`}>
              Home
            </Nav.Link>

            {user ? (
              <>
                <Nav.Link as={Link} to="/dashboard" className={`navbar-link-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                  Dashboard
                  {incomingRequests.length > 0 && (
                    <span className="badge bg-danger ms-2 animate-pulse">
                      {incomingRequests.length}
                    </span>
                  )}
                </Nav.Link>

                {/* Donor Availability Toggle */}
                {user.role === 'donor' && (
                  <div className="d-flex align-items-center mx-lg-3 my-2 my-lg-0 bg-dark bg-opacity-20 px-3 py-1.5 rounded-3 border border-secondary border-opacity-10">
                    <span className="me-2 text-muted-custom fw-medium" style={{ fontSize: '0.85rem' }}>
                      {user.isAvailable ? 'Active Help' : 'Go Active'}
                    </span>
                    <label className="switch-custom">
                      <input
                        type="checkbox"
                        checked={user.isAvailable || false}
                        onChange={handleToggle}
                      />
                      <span className="slider-custom"></span>
                    </label>
                  </div>
                )}

                {/* Profile Widget */}
                <div className="d-flex align-items-center ms-lg-2">
                  <div className="text-end me-3 d-none d-md-block">
                    <div className="fw-bold" style={{ fontSize: '0.9rem', color: '#1e293b' }}>{user.name}</div>
                    <div className="text-danger fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                      BLOOD: {user.bloodType}
                    </div>
                  </div>
                  <button className="btn-glass py-2 px-3 btn-sm" onClick={handleLogout}>
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="navbar-link-item">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register" className="btn-emergency py-2 px-3 text-white ms-lg-2 my-2 my-lg-0">
                  Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;