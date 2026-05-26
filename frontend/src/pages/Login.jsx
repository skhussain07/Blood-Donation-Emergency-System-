import React, { useState, useContext, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const { login, user } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if already logged in
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result && result.success) {
      navigate('/dashboard');
    } else {
      setErrorMessage(result?.message || 'Invalid Credentials');
    }
  };

  return (
    <Container className="py-5 my-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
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
                <h3 className="fw-bold">Welcome Back</h3>
                <p className="text-muted-custom" style={{ fontSize: '0.9rem' }}>
                  Sign in to connect to the Aether emergency network
                </p>
              </div>

              {errorMessage && (
                <Alert variant="danger" className="bg-danger bg-opacity-10 border-danger border-opacity-25 text-danger py-2 px-3 mb-4 rounded-3" style={{ fontSize: '0.9rem' }}>
                  {errorMessage}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="formEmail">
                  <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                    Email Address
                  </Form.Label>
                  <Form.Control
                    type="email"
                    required
                    placeholder="Enter email address"
                    className="form-control-custom"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Form.Group>

                <Form.Group className="mb-4" controlId="formPassword">
                  <Form.Label className="text-muted-custom fw-semibold mb-1" style={{ fontSize: '0.85rem' }}>
                    Password
                  </Form.Label>
                  <Form.Control
                    type="password"
                    required
                    placeholder="Enter password"
                    className="form-control-custom"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </Form.Group>

                <Button
                  type="submit"
                  disabled={loading}
                  className="btn-emergency w-100 py-2.5 mb-3"
                  style={{ display: 'block' }}
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </Button>
              </Form>

              <div className="text-center mt-4">
                <span className="text-muted-custom" style={{ fontSize: '0.85rem' }}>
                  Don't have an account?{' '}
                  <Link to="/register" className="text-danger fw-semibold" style={{ textDecoration: 'none' }}>
                    Register Here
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

export default Login;
