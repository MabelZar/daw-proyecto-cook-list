import { useState } from 'react';
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';

export default function LoginPage() {
  const { login, isLoading, error } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [validated, setValidated] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      e.stopPropagation();
      setValidated(true);
      return;
    }
    const result = await login(formData.email, formData.password);
    if (result.success) {
      showSuccess('Sesión iniciada. ¡Bienvenido de nuevo!');
      const dest = location.state?.from?.pathname || '/recetas';
      navigate(dest, { replace: true });
    }
  };

  return (
    <Row className="justify-content-center">
      <Col xs={12} sm={10} md={7} lg={5} xl={4}>
        <Card className="shadow-sm">
          <Card.Body className="p-4">
            <h1 className="h3 text-center mb-1">Iniciar sesión</h1>
            <p className="text-center text-muted mb-4">Accede a tu cuenta de CookList</p>

            {location.search.includes('expired=true') && (
              <Alert variant="warning">Tu sesión ha expirado. Vuelve a iniciar sesión.</Alert>
            )}
            {error && (
              <Alert variant="danger" role="alert">
                {error}
              </Alert>
            )}

            <Form noValidate validated={validated} onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="loginEmail">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="tu@correo.com"
                  autoComplete="email"
                  required
                />
                <Form.Control.Feedback type="invalid">
                  Introduce un email válido.
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-4" controlId="loginPassword">
                <Form.Label>Contraseña</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                  autoComplete="current-password"
                  minLength={6}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  La contraseña debe tener al menos 6 caracteres.
                </Form.Control.Feedback>
              </Form.Group>

              <div className="d-grid">
                <Button type="submit" variant="primary" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      />
                      Entrandoâ€¦
                    </>
                  ) : (
                    'Iniciar sesión'
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
          <Card.Footer className="text-center text-muted">
            ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
          </Card.Footer>
        </Card>
      </Col>
    </Row>
  );
}
