import { Container, Nav, Navbar as BsNavbar, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <BsNavbar expand="sm" bg="dark" variant="dark" className="shadow-sm">
      <Container>
        <BsNavbar.Brand as={Link} to="/">
          ðŸ³ CookList
        </BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="main-nav" />
        <BsNavbar.Collapse id="main-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link as={Link} to="/" end>
              Inicio
            </Nav.Link>
            {isAuthenticated && (
              <>
                <Nav.Link as={Link} to="/recetas">
                  Recetas
                </Nav.Link>
                <Nav.Link as={Link} to="/menu-semanal">
                  Menú semanal
                </Nav.Link>
              </>
            )}
            {isAdmin && (
              <Nav.Link as={Link} to="/admin">
                Admin
              </Nav.Link>
            )}
            {isAuthenticated ? (
              <>
                <span className="navbar-text text-white-50 mx-2 d-none d-sm-inline">
                  {user?.name || user?.email}
                </span>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  Cerrar sesión
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  Iniciar sesión
                </Nav.Link>
                <Nav.Link as={Link} to="/register">
                  Registrarse
                </Nav.Link>
              </>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
