import Toast from 'react-bootstrap/Toast';
import ToastContainer from 'react-bootstrap/ToastContainer';

// Clases por variante con contraste WCAG AA: texto blanco sobre fondos
// oscuros (success/danger) y texto oscuro sobre fondo claro (info)
const VARIANT_CLASSES = {
  success: 'bg-success text-white',
  danger: 'bg-danger text-white',
  info: 'bg-info text-dark',
};

export default function ToastStack({ toasts, onDismiss }) {
  return (
    <ToastContainer position="top-end" className="p-3" style={{ zIndex: 1090 }}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          className={VARIANT_CLASSES[toast.variant] || ''}
          onClose={() => onDismiss(toast.id)}
        >
          <Toast.Body className="fw-semibold">{toast.message}</Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
}
