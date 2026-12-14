import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Form, InputGroup, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/useToast';
import { useAuth } from '../../context/useAuth';
import {
  deleteRecipeAdmin,
  findAllRecipesByName,
  getAllRecipes,
} from '../../services/recipeService';
import { getErrorMessage } from '../../services/errorUtils';
import TableSkeleton from '../../components/TableSkeleton';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminRecipesPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [recipes, setRecipes] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Carga y busqueda por nombre con debounce
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const request = search.trim()
        ? findAllRecipesByName(search.trim())
        : getAllRecipes();
      request
        .then((data) => {
          if (!active) return;
          setRecipes(data);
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

  const handleDelete = async () => {
    if (!recipeToDelete) return;
    setIsDeleting(true);
    try {
      await deleteRecipeAdmin(recipeToDelete.id);
      setRecipes((list) => list.filter((recipe) => recipe.id !== recipeToDelete.id));
      showSuccess(`Receta "${recipeToDelete.name}" eliminada.`);
      setRecipeToDelete(null);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  // El nombre del propietario no viene en el DTO: se deriva del userId
  const ownerLabel = (recipe) => {
    if (recipe.userId === null) return 'Pública';
    if (recipe.userId === user?.id) return `Tú (#${recipe.userId})`;
    return `Usuario #${recipe.userId}`;
  };

  const sortedRecipes = useMemo(
    () => [...(recipes || [])].sort((a, b) => a.name.localeCompare(b.name)),
    [recipes]
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Recetas</h2>
        <Button variant="primary" onClick={() => navigate('/admin/recetas/nueva')}>
          + Nueva receta
        </Button>
      </div>

      <Form.Group className="mb-4" controlId="adminRecipeSearch">
        <Form.Label className="visually-hidden">Buscar receta</Form.Label>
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

      {isLoading && <TableSkeleton columns={5} />}

      {loadError && <Alert variant="danger">{loadError}</Alert>}

      {!isLoading && !loadError && sortedRecipes.length === 0 && (
        <Alert variant="info">No hay recetas que coincidan con la busqueda.</Alert>
      )}

      {!isLoading && !loadError && sortedRecipes.length > 0 && (
        <Table responsive hover className="align-middle">
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Categoria</th>
              <th scope="col">Propietario</th>
              <th scope="col">Preparacion</th>
              <th scope="col" className="text-end">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedRecipes.map((recipe) => (
              <tr key={recipe.id}>
                <td className="fw-semibold">{recipe.name}</td>
                <td>{recipe.categoryName}</td>
                <td>
                  {recipe.userId === null ? (
                    <Badge bg="secondary">{ownerLabel(recipe)}</Badge>
                  ) : (
                    ownerLabel(recipe)
                  )}
                </td>
                <td>{recipe.preparationMinutes} min</td>
                <td className="text-end">
                  <div className="d-flex gap-2 justify-content-end">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => navigate(`/admin/recetas/${recipe.id}/editar`)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => setRecipeToDelete(recipe)}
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

      <ConfirmModal
        show={Boolean(recipeToDelete)}
        title="Eliminar receta"
        message={`¿Seguro que quieres eliminar "${recipeToDelete?.name}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        isBusy={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setRecipeToDelete(null)}
      />
    </div>
  );
}
