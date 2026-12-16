import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Form, InputGroup, Modal, Table } from 'react-bootstrap';
import { useToast } from '../../context/useToast';
import {
  createIngredient,
  deleteIngredient,
  findIngredientsByName,
  getIngredients,
  updateIngredient,
} from '../../services/ingredientService';
import { getUnits } from '../../services/unitService';
import { getErrorMessage, getFieldErrors } from '../../services/errorUtils';
import TableSkeleton from '../../components/TableSkeleton';
import ConfirmModal from '../../components/ConfirmModal';

const EMPTY_FORM = { name: '', unitId: '' };

export default function AdminIngredientsPage() {
  const { showSuccess, showError } = useToast();

  const [ingredients, setIngredients] = useState(null);
  const [units, setUnits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');

  // Modal de alta/edicion
  const [editing, setEditing] = useState(null); // null | { id | null, ...form }
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [ingredientToDelete, setIngredientToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    getUnits()
      .then((data) => active && setUnits(data))
      .catch(() => active && setUnits([]));
    return () => {
      active = false;
    };
  }, []);

  // Carga y busqueda por nombre con debounce
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const request = search.trim()
        ? findIngredientsByName(search.trim())
        : getIngredients();
      request
        .then((data) => {
          if (!active) return;
          setIngredients(data);
          setLoadError(null);
        })
        .catch((err) => {
          if (!active) return;
          setLoadError(getErrorMessage(err));
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, search ? 350 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  const openCreate = () => {
    setFieldErrors({});
    setFormError(null);
    setEditing({ id: null, ...EMPTY_FORM });
  };

  const openEdit = (ingredient) => {
    setFieldErrors({});
    setFormError(null);
    setEditing({
      id: ingredient.id,
      name: ingredient.name,
      unitId: String(ingredient.unitId),
    });
  };

  const handleFormChange = (e) => {
    setEditing({ ...editing, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);
    const payload = { name: editing.name, unitId: Number(editing.unitId) };
    try {
      if (editing.id) {
        await updateIngredient(editing.id, payload);
        showSuccess(`Ingrediente "${editing.name}" actualizado.`);
      } else {
        await createIngredient(payload);
        showSuccess(`Ingrediente "${editing.name}" creado.`);
      }
      setEditing(null);
      // Refresca el listado para recoger el cambio
      const data = search.trim() ? await findIngredientsByName(search.trim()) : await getIngredients();
      setIngredients(data);
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (mapped) {
        setFieldErrors(mapped);
        setFormError('Revisa los campos marcados del formulario.');
      } else {
        setFormError(getErrorMessage(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!ingredientToDelete) return;
    setIsDeleting(true);
    try {
      await deleteIngredient(ingredientToDelete.id);
      setIngredients((list) => list.filter((ing) => ing.id !== ingredientToDelete.id));
      showSuccess(`Ingrediente "${ingredientToDelete.name}" eliminado.`);
      setIngredientToDelete(null);
    } catch (err) {
      // 409 RESTRICT si el ingrediente esta en recetas
      showError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const sortedIngredients = useMemo(
    () => [...(ingredients || [])].sort((a, b) => a.name.localeCompare(b.name)),
    [ingredients]
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Ingredientes</h2>
        <Button variant="primary" onClick={openCreate}>
          + Nuevo ingrediente
        </Button>
      </div>

      <Form.Group className="mb-4" controlId="adminIngredientSearch">
        <Form.Label className="visually-hidden">Buscar ingrediente</Form.Label>
        <InputGroup>
          <InputGroup.Text aria-hidden="true">🔍</InputGroup.Text>
          <Form.Control
            type="search"
            placeholder="Buscar por nombre (ej. arroz)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
      </Form.Group>

      {isLoading && <TableSkeleton columns={3} />}

      {loadError && <Alert variant="danger">{loadError}</Alert>}

      {!isLoading && !loadError && sortedIngredients.length === 0 && (
        <Alert variant="info">No hay ingredientes que coincidan con la busqueda.</Alert>
      )}

      {!isLoading && !loadError && sortedIngredients.length > 0 && (
        <Table responsive hover className="align-middle">
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Unidad</th>
              <th scope="col" className="text-end">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedIngredients.map((ingredient) => (
              <tr key={ingredient.id}>
                <td className="fw-semibold">{ingredient.name}</td>
                <td>
                  {ingredient.unitName} ({ingredient.unitSymbol})
                </td>
                <td className="text-end">
                  <div className="d-flex gap-2 justify-content-end">
                    <Button variant="outline-secondary" size="sm" onClick={() => openEdit(ingredient)}>
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setIngredientToDelete(ingredient)}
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
            <Modal.Title>{editing?.id ? 'Editar ingrediente' : 'Nuevo ingrediente'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formError && <Alert variant="danger">{formError}</Alert>}
            <Form.Group className="mb-3" controlId="ingredientName">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={editing?.name || ''}
                onChange={handleFormChange}
                required
                maxLength={150}
                placeholder="Ej. Harina"
                isInvalid={Boolean(fieldErrors.name)}
              />
              <Form.Control.Feedback type="invalid">
                {fieldErrors.name || 'El nombre es obligatorio.'}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group controlId="ingredientUnit">
              <Form.Label>Unidad</Form.Label>
              <Form.Select
                name="unitId"
                value={editing?.unitId || ''}
                onChange={handleFormChange}
                required
                isInvalid={Boolean(fieldErrors.unitId)}
              >
                <option value="">Selecciona…</option>
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name} ({unit.symbol})
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">
                {fieldErrors.unitId || 'Selecciona una unidad.'}
              </Form.Control.Feedback>
              <Form.Text className="text-muted">
                La unidad es fija por ingrediente: no se convierte entre unidades.
              </Form.Text>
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
        show={Boolean(ingredientToDelete)}
        title="Eliminar ingrediente"
        message={`¿Seguro que quieres eliminar "${ingredientToDelete?.name}"? Si está en alguna receta, no se podrá borrar.`}
        confirmLabel="Eliminar"
        isBusy={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIngredientToDelete(null)}
      />
    </div>
  );
}
