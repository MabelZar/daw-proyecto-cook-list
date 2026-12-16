import { Alert } from 'react-bootstrap';

export default function NotFoundPage() {
  return (
    <Alert variant="warning" className="text-center py-5">
      <h1 className="display-6">404 · Página no encontrada</h1>
      <p className="mb-0">La página que buscas no existe o ha sido movida.</p>
    </Alert>
  );
}
