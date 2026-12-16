import { Container } from 'react-bootstrap';
import Navbar from '../components/Navbar';

export default function MainLayout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Container className="py-4">{children}</Container>
      </main>
      <footer className="bg-dark text-white-50 text-center py-3 mt-auto">
        <small> CookList · Proyecto Intermodular 2º DAW · CIFP Avilés</small>
      </footer>
    </div>
  );
}
