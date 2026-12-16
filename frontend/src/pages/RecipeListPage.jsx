import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Form, InputGroup, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import { deleteRecipe, findRecipesByName, getRecipesForUser } from '../services/recipeService';
import { getErrorMessage } from '../services/errorUtils';
import RecipeSkeletonCard from '../components/RecipeSkeletonCard';
import ConfirmModal from '../components/ConfirmModal';

export default function RecipeListPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [recipes, setRecipes] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Carga y busqueda en un solo flujo con debounce: sin setState
  // sincrono en el efecto (evita renders en cascada)
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const request = search.trim()
        ? findRecipesByName(search.trim())
        : getRecipesForUser();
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
      await deleteRecipe(recipeToDelete.id);
      // Actualizacion reactiva del listado sin recargar la pagina
      setRecipes((list) => list.filter((recipe) => recipe.id !== recipeToDelete.id));
      showSuccess(`Receta "${recipeToDelete.name}" eliminada.`);
      setRecipeToDelete(null);
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-0">Recetas</h1>
          <p className="text-muted mb-0">
            Recetas públicas de la aplicación y tus recetas privadas.
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/recetas/nueva')}>
          + Nueva receta
        </Button>
      </div>

      <Form.Group className="mb-4" controlId="recipeSearch">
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

      {isLoading && (
        <Row className="g-3" data-testid="recipe-skeletons">
          <RecipeSkeletonCard />
          <RecipeSkeletonCard />
          <RecipeSkeletonCard />
        </Row>
      )}

      {loadError && <Alert variant="danger">{loadError}</Alert>}

      {!isLoading && !loadError && recipes.length === 0 && (
        <Alert variant="info">
          No hay recetas que coincidan con la búsqueda.{' '}
          <Link to="/recetas/nueva">Crea la primera</Link>.
        </Alert>
      )}

      {!isLoading && !loadError && recipes.length > 0 && (
        <Row className="g-3">
          {recipes.map((recipe) => {
            const isOwn = recipe.userId === user?.id;
            return (
              <Col key={recipe.id} xs={12} sm={6} lg={4}>
                <Card className="h-100 shadow-sm">
                  <Card.Body className="d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                      <Card.Title as="h2" className="h5 mb-0">
                        {recipe.name}
                      </Card.Title>
                      {isOwn ? (
                        <Badge bg="primary">Propia</Badge>
                      ) : (
                        <Badge bg="secondary">Pública</Badge>
                      )}
                    </div>
                    <Badge bg="light" text="dark" className="align-self-start mb-2">
                      {recipe.categoryName}
                    </Badge>
                    {recipe.description && (
                      <Card.Text className="text-truncate">{recipe.description}</Card.Text>
                    )}
                    <div className="mt-auto text-muted small">
                      ⏱ {recipe.preparationMinutes} min
                    </div>
                  </Card.Body>
                  <Card.Footer className="d-flex gap-2">
                    <Button
                      as={Link}
                      to={`/recetas/${recipe.id}`}
                      variant="outline-primary"
                      size="sm"
                      className="flex-grow-1"
                    >
                      Ver detalle
                    </Button>
                    {isOwn && (
                      <>
                        <Button
                          as={Link}
                          to={`/recetas/${recipe.id}/editar`}
                          variant="outline-secondary"
                          size="sm"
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
                      </>
                    )}
                  </Card.Footer>
                </Card>
              </Col>
            );
          })}
        </Row>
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
