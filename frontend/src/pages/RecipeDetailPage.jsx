import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Row, Spinner, Table } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getRecipeById } from '../services/recipeService';
import { getErrorMessage } from '../services/errorUtils';

export default function RecipeDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getRecipeById(id)
      .then((data) => active && setRecipe(data))
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner role="status" aria-hidden="true" />
        <p className="mt-2 text-muted">Cargando receta…</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        {error}{' '}
        <Link to="/recetas">Volver al listado</Link>
      </Alert>
    );
  }

  const isOwn = recipe.userId === user?.id;

  return (
    <Row className="justify-content-center">
      <Col lg={9} xl={8}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h1 className="h3 mb-1">{recipe.name}</h1>
            <div className="d-flex gap-2 align-items-center">
              <Badge bg="secondary">{recipe.categoryName}</Badge>
              <span className="text-muted">⏱ {recipe.preparationMinutes} min</span>
            </div>
          </div>
          <div className="d-flex gap-2">
            {isOwn && (
              <Button
                as={Link}
                to={`/recetas/${recipe.id}/editar`}
                variant="primary"
              >
                Editar
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate('/recetas')}>
              Volver
            </Button>
          </div>
        </div>

        <Card className="shadow-sm mb-4">
          <Card.Body>
            <Card.Subtitle as="h2" className="h6 text-muted mb-2">
              Descripción
            </Card.Subtitle>
            <Card.Text>{recipe.description || 'Sin descripción.'}</Card.Text>
          </Card.Body>
        </Card>

        <Card className="shadow-sm">
          <Card.Body>
            <Card.Subtitle as="h2" className="h6 text-muted mb-3">
              Ingredientes
            </Card.Subtitle>
            <Table striped responsive aria-label={`Ingredientes de ${recipe.name}`}>
              <thead>
                <tr>
                  <th scope="col">Ingrediente</th>
                  <th scope="col">Cantidad</th>
                  <th scope="col">Unidad</th>
                </tr>
              </thead>
              <tbody>
                {(recipe.ingredients || []).map((line) => (
                  <tr key={`${line.recipeId}-${line.ingredientId}`}>
                    <td>{line.ingredientName}</td>
                    <td>{line.quantity}</td>
                    <td>{line.unitSymbol}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
