import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Form, Modal, Table } from 'react-bootstrap';
import { useToast } from '../../context/useToast';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../../services/categoryService';
import { getErrorMessage, getFieldErrors } from '../../services/errorUtils';
import TableSkeleton from '../../components/TableSkeleton';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminCategoriesPage() {
  const { showSuccess, showError } = useToast();

  const [categories, setCategories] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Modal de alta/edicion
  const [editing, setEditing] = useState(null); // null | { id | null, name }
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = () => {
    getCategories()
      .then((data) => {
        setCategories(data);
        setLoadError(null);
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setFieldErrors({});
    setFormError(null);
    setEditing({ id: null, name: '' });
  };

  const openEdit = (category) => {
    setFieldErrors({});
    setFormError(null);
    setEditing({ id: category.id, name: category.name });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);
    try {
      if (editing.id) {
        await updateCategory(editing.id, { name: editing.name });
        showSuccess(`Categoria "${editing.name}" actualizada.`);
      } else {
        await createCategory({ name: editing.name });
        showSuccess(`Categoria "${editing.name}" creada.`);
      }
      setEditing(null);
      load();
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (mapped) {
        setFieldErrors(mapped);
        setFormError('Revisa los campos marcados del formulario.');
      } else {
        // 409 si ya existe una categoria con ese nombre
        setFormError(getErrorMessage(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    setIsDeleting(true);
    try {
      await deleteCategory(categoryToDelete.id);
      setCategories((list) => list.filter((cat) => cat.id !== categoryToDelete.id));
      showSuccess(`Categoria "${categoryToDelete.name}" eliminada.`);
      setCategoryToDelete(null);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const sortedCategories = useMemo(
    () => [...(categories || [])].sort((a, b) => a.name.localeCompare(b.name)),
    [categories]
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Categorias</h2>
        <Button variant="primary" onClick={openCreate}>
          + Nueva categoria
        </Button>
      </div>

      {isLoading && <TableSkeleton columns={2} />}

      {loadError && <Alert variant="danger">{loadError}</Alert>}

      {!isLoading && !loadError && sortedCategories.length === 0 && (
        <Alert variant="info">No hay categorias registradas.</Alert>
      )}

      {!isLoading && !loadError && sortedCategories.length > 0 && (
        <Table responsive hover className="align-middle">
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col" className="text-end">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedCategories.map((category) => (
              <tr key={category.id}>
                <td className="fw-semibold">{category.name}</td>
                <td className="text-end">
                  <div className="d-flex gap-2 justify-content-end">
                    <Button variant="outline-secondary" size="sm" onClick={() => openEdit(category)}>
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setCategoryToDelete(category)}
                    >
                      Borrar
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={Boolean(editing)} onHide={() => setEditing(null)} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{editing?.id ? 'Editar categoria' : 'Nueva categoria'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Form.Group controlId="categoryName">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={editing?.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                required
                maxLength={50}
                placeholder="Ej. Postres"
                isInvalid={Boolean(fieldErrors.name)}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.name || 'El nombre es obligatorio.'}
              </Form.Control.Feedback>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              )}
              {editing?.id ? 'Guardar cambios' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(categoryToDelete)}
        title="Eliminar categoria"
        message={`¿Seguro que quieres eliminar "${categoryToDelete?.name}"? Si hay recetas con esta categoria, no se podrá borrar.`}
        confirmLabel="Eliminar"
        isBusy={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setCategoryToDelete(null)}
      />
    </div>
  );
}
