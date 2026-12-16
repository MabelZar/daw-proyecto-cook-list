import { Button, Modal } from 'react-bootstrap';

// Modal de confirmacion generico para acciones destructivas
export default function ConfirmModal({
  show,
  title,
  message,
  confirmLabel = 'Confirmar',
  isBusy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal show={show} onHide={onCancel} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={isBusy}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={isBusy}>
          {isBusy && (
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
          )}
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
