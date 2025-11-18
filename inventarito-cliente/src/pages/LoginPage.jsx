// Contenido COMPLETO y CORREGIDO para: inventarito-cliente/src/pages/LoginPage.jsx

import React from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext'; 

function LoginPage() {
  
  // --- ¡CORRECCIÓN! ---
  // Los estados ahora inician vacíos
  const [email, setEmail] = React.useState(''); // <-- CORREGIDO
  const [password, setPassword] = React.useState(''); // <-- CORREGIDO
  
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const { login } = useAuth(); 

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  // El JSX (HTML de React)
  return (
    <Container fluid style={{ backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
      <Row className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Col md={6} lg={4}>
          <Card className="shadow-sm border-0 rounded-3">
            <Card.Body className="p-4 p-sm-5">
              <div className="text-center mb-4">
                <h2 className="mt-2">Inventarito V2</h2>
                <p className="text-muted">Por favor, inicie sesión</p>
              </div>

              <Form onSubmit={handleLogin}>
                {error && <Alert variant="danger">{error}</Alert>}

                <Form.Group className="mb-3" controlId="formBasicEmail">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Correo Duoc UC " // <-- Cambiado el placeholder
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formBasicPassword">
                  <Form.Label>Contraseña</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Contraseña" // <-- Cambiado el placeholder
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Form.Group>

                <div className="d-grid">
                  <Button variant="primary" type="submit" size="lg" disabled={loading}>
                    {loading ? (
                      <>
                        <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true"/>
                        <span className="ms-2">Ingresando...</span>
                      </>
                    ) : (
                      'Ingresar'
                    )}
                  </Button>
                </div>
              </Form>
              
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default LoginPage;