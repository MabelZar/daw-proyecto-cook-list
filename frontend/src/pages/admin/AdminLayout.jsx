import { Col, Nav, Row } from 'react-bootstrap';
import { Link, Outlet, useParams } from 'react-router-dom';

const SECTIONS = [
  { slug: 'resumen', label: 'Resumen' },
  { slug: 'recetas', label: 'Recetas' },
  { slug: 'ingredientes', label: 'Ingredientes' },
  { slug: 'categorias', label: 'Categorias' },
  { slug: 'usuarios', label: 'Usuarios' },
];

// Layout del panel de administracion: navegacion lateral + rutas anidadas
export default function AdminLayout() {
  const { section } = useParams();
  const active = SECTIONS.some((s) => s.slug === section) ? section : 'resumen';

  return (
    <div>
      <h1 className="h3 mb-1">Panel de administracion</h1>
      <p className="text-muted mb-4">
        Gestion de recetas, ingredientes, categorias y usuarios de CookList.
      </p>
      <Row className="g-4">
        <Col lg={2} md={3} sm={4} xs={12}>
          <Nav variant="pills" className="flex-lg-column bg-light rounded p-2 gap-1">
            {SECTIONS.map((s) => (
              <Nav.Link
                key={s.slug}
                as={Link}
                to={s.slug === 'resumen' ? '/admin' : `/admin/${s.slug}`}
                eventKey={s.slug}
                active={active === s.slug}
              >
                {s.label}
              </Nav.Link>
            ))}
          </Nav>
        </Col>
        <Col lg={10} md={9} sm={8} xs={12}>
          <Outlet />
        </Col>
      </Row>
    </div>
  );
}
