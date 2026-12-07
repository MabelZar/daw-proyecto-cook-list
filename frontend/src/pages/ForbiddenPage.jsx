import { Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <Alert variant="danger" className="text-center py-5">
      <h1 className="display-6">403 · Acceso denegado</h1>
      <p className="mb-0">
        No tienes permisos para acceder a esta sección.{' '}
        <Link to="/">Volver al inicio</Link>
      </p>
    </Alert>
  );
}
