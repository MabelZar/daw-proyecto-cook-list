import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const features = [
  {
    icon: 'ðŸ“–',
    title: 'Recetas públicas',
    text: 'Explora un catálogo de recetas compartidas por la comunidad y por nuestro equipo.',
  },
  {
    icon: 'âœï¸',
    title: 'Tus propias recetas',
    text: 'Crea, edita y elimina tus recetas privadas. Solo tú puedes verlas y organizarlas.',
  },
  {
    icon: 'ðŸ—“ï¸',
    title: 'Menú semanal',
    text: 'Planifica tu semana eligiendo recetas y obtén automáticamente la lista de la compra con todos los ingredientes.',
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      {/* Hero */}
      <section className="text-center py-5 bg-light rounded-3 mb-5 px-3">
        <h1 className="display-4 fw-bold">Bienvenido a CookList ðŸ³</h1>
        <p className="lead text-muted mx-auto" style={{ maxWidth: '44rem' }}>
          Tu aplicación de cocina: consulta recetas, guarda las tuyas y genera el menú semanal
          con la lista de ingredientes lista para ir a comprar.
        </p>
        <div className="d-flex justify-content-center gap-2 flex-wrap">
          {isAuthenticated ? (
            <>
              <Button as={Link} to="/recetas" variant="primary" size="lg">
                Ir a mis recetas
              </Button>
              <Button as={Link} to="/menu-semanal" variant="outline-primary" size="lg">
                Planificar mi semana
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="primary" size="lg">
                Iniciar sesión
              </Button>
              <Button as={Link} to="/register" variant="outline-primary" size="lg">
                Crear cuenta
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Features */}
      <section aria-label="Características de la aplicación">
        <h2 className="h4 text-center mb-4">¿Qué puedes hacer con CookList?</h2>
        <Row className="g-4 justify-content-center">
          {features.map((f) => (
            <Col key={f.title} xs={12} md={4}>
              <Card className="h-100 text-center shadow-sm">
                <Card.Body className="d-flex flex-column">
                  <div className="fs-1 mb-2" aria-hidden="true">
                    {f.icon}
                  </div>
                  <Card.Title>{f.title}</Card.Title>
                  <Card.Text className="text-muted">{f.text}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </section>
    </>
  );
}
