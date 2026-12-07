import { useState } from 'react';
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function RegisterPage() {
  const { register, isLoading, error } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    familySize: '',
    birthDate: '',
  });
  const [validated, setValidated] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setFieldErrors({});
    setSuccess(false);

    if (formData.password !== formData.confirmPassword) {
      form.elements.confirmPassword.setCustomValidity('Las contraseñas no coinciden.');
    } else {
      form.elements.confirmPassword.setCustomValidity('');
    }

    if (!form.checkValidity()) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      familySize: Number(formData.familySize),
      ...(formData.birthDate ? { birthDate: formData.birthDate } : {}),
    });
    if (result.success) {
      setSuccess(true);
      setFormData({ name: '', email: '', password: '', confirmPassword: '', familySize: '', birthDate: '' });
      setValidated(false);
    } else if (result.fieldErrors) {
      setFieldErrors(result.fieldErrors);
    }
  };

  const fieldError = (name) =>
    fieldErrors[name] ? (
      <Form.Control.Feedback type="invalid" className="d-block">
        {Array.isArray(fieldErrors[name]) ? fieldErrors[name].join(' ') : fieldErrors[name]}
      </Form.Control.Feedback>
    ) : null;

  return (
    <Row className="justify-content-center">
      <Col xs={12} sm={10} md={8} lg={6} xl={5}>
        <Card className="shadow-sm">
          <Card.Body className="p-4">
            <h1 className="h3 text-center mb-1">Crear cuenta</h1>
            <p className="text-center text-muted mb-4">Únete a CookList gratis</p>

            {success && (
              <Alert variant="success">
                Â¡Cuenta creada correctamente! Ya puedes iniciar sesión.
              </Alert>
            )}
            {error && !success && <Alert variant="danger">{error}</Alert>}

            <Form noValidate validated={validated} onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="regName">
                <Form.Label>Nombre</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Tu nombre"
                  autoComplete="name"
                  required
                />
                <Form.Control.Feedback type="invalid">El nombre es obligatorio.</Form.Control.Feedback>
                {fieldError('name')}
              </Form.Group>

              <Form.Group className="mb-3" controlId="regEmail">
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
                <Form.Control.Feedback type="invalid">Introduce un email válido.</Form.Control.Feedback>
                {fieldError('email')}
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="regFamilySize">
                    <Form.Label>Tamaño de la familia</Form.Label>
                    <Form.Control
                      type="number"
                      name="familySize"
                      value={formData.familySize}
                      onChange={handleChange}
                      placeholder="Número de personas"
                      min={1}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      Indica el número de personas (mínimo 1).
                    </Form.Control.Feedback>
                    {fieldError('familySize')}
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="regBirthDate">
                    <Form.Label>Fecha de nacimiento (opcional)</Form.Label>
                    <Form.Control
                      type="date"
                      name="birthDate"
                      value={formData.birthDate}
                      onChange={handleChange}
                      max={new Date().toISOString().split('T')[0]}
                    />
                    {fieldError('birthDate')}
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="regPassword">
                    <Form.Label>Contraseña</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Mínimo 6 caracteres"
                      autoComplete="new-password"
                      minLength={6}
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      Mínimo 6 caracteres.
                    </Form.Control.Feedback>
                    {fieldError('password')}
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3" controlId="regConfirmPassword">
                    <Form.Label>Confirmar contraseña</Form.Label>
                    <Form.Control
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repite la contraseña"
                      autoComplete="new-password"
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      Las contraseñas no coinciden.
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-grid mt-2">
                <Button type="submit" variant="primary" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                      Registrandoâ€¦
                    </>
                  ) : (
                    'Crear cuenta'
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
          <Card.Footer className="text-center text-muted">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </Card.Footer>
        </Card>
      </Col>
    </Row>
  );
}
