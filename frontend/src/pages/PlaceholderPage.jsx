import { Alert } from 'react-bootstrap';

export default function PlaceholderPage({ title, description }) {
  return (
    <Alert variant="info" className="text-center py-5">
      <h1 className="h3 mb-3">{title}</h1>
      <p className="mb-0 text-muted">{description}</p>
    </Alert>
  );
}
