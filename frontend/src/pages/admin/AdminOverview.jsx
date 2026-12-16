import { Card, Col, ListGroup, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const SECTIONS = [
  {
    to: '/admin/recetas',
    title: 'Recetas',
    text: 'Ver, crear, editar y borrar todas las recetas, incluidas las privadas de cualquier usuario.',
  },
  {
    to: '/admin/ingredientes',
    title: 'Ingredientes',
    text: 'Gestionar el catalogo de ingredientes y su unidad de medida.',
  },
  {
    to: '/admin/categorias',
    title: 'Categorias',
    text: 'Crear, editar y borrar categorias de recetas.',
  },
  {
    to: '/admin/usuarios',
    title: 'Usuarios',
    text: 'Consultar cuentas registradas, crear usuarios y desactivarlos.',
  },
];

// Resumen: indice de secciones del panel
export default function AdminOverview() {
  return (
    <Row className="g-3">
      {SECTIONS.map((section) => (
        <Col key={section.to} xs={12} md={6}>
          <Card
            as={Link}
            to={section.to}
            className="h-100 shadow-sm text-decoration-none"
          >
            <Card.Body>
              <Card.Title as="h2" className="h5 mb-1">
                {section.title}
              </Card.Title>
              <Card.Text className="text-muted mb-0">{section.text}</Card.Text>
            </Card.Body>
            <ListGroup variant="flush">
              <ListGroup.Item className="text-primary">Acceder</ListGroup.Item>
            </ListGroup>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
