import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Form,
  InputGroup,
  Row,
  Table,
} from 'react-bootstrap';
import { getErrorMessage } from '../services/errorUtils';
import { getRecipesForUser } from '../services/recipeService';
import { calculateShoppingList } from '../services/mealPlanService';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';

const DAY_NAMES = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

// Lunes de la semana actual
function getMonday(date) {
  const result = new Date(date);
  const day = (result.getDay() + 6) % 7; // domingo=6
  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);
  return result;
}

// Devuelve la fecha (local, sin desfase UTC) en formato YYYY-MM-DD
function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function MealPlannerPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [recipes, setRecipes] = useState(null);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Plan solo en memoria (indice del dia -> receta), sin persistencia
  const [plan, setPlan] = useState({});
  const [selections, setSelections] = useState({});
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    let active = true;
    getRecipesForUser()
      .then((data) => {
        if (!active) return;
        setRecipes(data);
        setLoadError(null);
      })
      .catch((err) => {
        if (active) setLoadError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoadingRecipes(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Fechas internas (no se muestran): lunes..domingo de la semana actual
  const weekDays = useMemo(() => {
    const monday = getMonday(new Date());
    return DAY_NAMES.map((name, index) => {
      const date = new Date(monday);
      date.setDate(date.getDate() + index);
      return { name, index, iso: toISODate(date) };
    });
  }, []);

  const weekAssignments = useMemo(
    () =>
      weekDays.flatMap(({ name, index, iso }) => {
        const item = plan[index];
        return item ? [{ ...item, dayName: name, date: iso }] : [];
      }),
    [plan, weekDays]
  );

  // Un dia solo puede tener una receta: al anadir se sustituye la anterior
  const handleAdd = (index) => {
    const recipeId = Number(selections[index]);
    if (!recipeId) return;
    const recipe = recipes.find((r) => r.id === recipeId);
    setPlan((prev) => ({
      ...prev,
      [index]: { recipeId, recipeName: recipe.name },
    }));
    setSelections((prev) => ({ ...prev, [index]: '' }));
    setResult(null);
  };

  const handleRemove = (index) => {
    setPlan((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
    setResult(null);
  };

  const handleCalculate = async () => {
    if (weekAssignments.length === 0) return;
    setIsCalculating(true);
    try {
      const payload = weekAssignments.map(({ date, recipeId }) => ({
        date,
        recipeId,
      }));
      const data = await calculateShoppingList(payload);
      data.shoppingList.sort((a, b) =>
        a.ingredientName.localeCompare(b.ingredientName, 'es')
      );
      setResult(data);
      showSuccess('Lista de la compra calculada.');
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setIsCalculating(false);
    }
  };

  // Comparte la lista de la compra por WhatsApp (abre WhatsApp con el texto listo)
  const handleShareWhatsApp = () => {
    const lines = result.shoppingList.map(
      (item) => `- ${item.ingredientName}: ${item.totalQuantity} ${item.unitName}`
    );
    const message = ['Lista de la compra (CookList):', ...lines].join('\n');
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 mb-0">Menú semanal</h1>
        <p className="text-muted mb-0">
          Asigna una receta a cada día de la semana y calcula tu lista de la
          compra. Los días que dejes vacíos no se tienen en cuenta.
        </p>
      </div>

      {isLoadingRecipes && (
        <Card className="mb-4 shadow-sm" data-testid="planner-skeleton">
          <Card.Body>
            <p className="placeholder-glow mb-2">
              <span className="placeholder col-4" />
            </p>
            {DAY_NAMES.map((day) => (
              <p className="placeholder-glow mb-1" key={day}>
                <span className="placeholder col-2" />{' '}
                <span className="placeholder col-6" />
              </p>
            ))}
          </Card.Body>
        </Card>
      )}

      {loadError && <Alert variant="danger">{loadError}</Alert>}

      {/* Asignación por día */}
      {!isLoadingRecipes && !loadError && (
        <Card className="mb-4 shadow-sm">
          <Card.Header as="h2" className="h6">
            Asignación de recetas
          </Card.Header>
          <Card.Body>
            {recipes.length === 0 && (
              <Alert variant="info" className="mb-0">
                No tienes recetas disponibles todavía. Crea una receta para
                poder planificar tu menú.
              </Alert>
            )}
            {recipes.length > 0 &&
              weekDays.map(({ name, index }) => {
                const item = plan[index];
                const label = `receta-${index}`;
                return (
                  <Form.Group
                    key={name}
                    controlId={label}
                    className="mb-3 border-bottom pb-3 last-border-0"
                  >
                    <Form.Label className="d-block">
                      <strong className="text-capitalize">{name}</strong>
                    </Form.Label>
                    <InputGroup>
                      <Form.Select
                        value={selections[index] || ''}
                        onChange={(e) =>
                          setSelections((prev) => ({
                            ...prev,
                            [index]: e.target.value,
                          }))
                        }
                        aria-label={`Receta para el ${name}`}
                      >
                        <option value="">Elige una receta…</option>
                        {recipes.map((recipe) => (
                          <option key={recipe.id} value={recipe.id}>
                            {recipe.name}
                          </option>
                        ))}
                      </Form.Select>
                      <Button
                        variant="primary"
                        onClick={() => handleAdd(index)}
                        disabled={!selections[index]}
                      >
                        Añadir
                      </Button>
                    </InputGroup>
                    {item && (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        <Badge
                          bg="secondary"
                          className="d-inline-flex align-items-center gap-1 fw-normal py-2 px-2"
                        >
                          {item.recipeName}
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 text-white"
                            style={{ textDecoration: 'none' }}
                            aria-label={`Eliminar ${item.recipeName} del ${name}`}
                            onClick={() => handleRemove(index)}
                          >
                            ×
                          </Button>
                        </Badge>
                      </div>
                    )}
                  </Form.Group>
                );
              })}
          </Card.Body>
          <Card.Footer className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span className="text-muted small">
              {weekAssignments.length === 0
                ? 'Sin asignaciones.'
                : `${weekAssignments.length} receta(s) asignada(s).`}
            </span>
            <Button
              variant="success"
              onClick={handleCalculate}
              disabled={weekAssignments.length === 0 || isCalculating}
            >
              {isCalculating && (
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                />
              )}
              Calcular lista de la compra
            </Button>
          </Card.Footer>
        </Card>
      )}

      {/* Resultado */}
      {result && (
        <Row className="g-3">
          <div className="col-12 col-lg-6">
            <Card className="h-100 shadow-sm">
              <Card.Header as="h2" className="h6">
                Menú por día
              </Card.Header>
              <Table
                responsive
                striped
                hover
                className="mb-0 align-middle"
              >
                <caption className="px-3 text-muted">
                  Menú de la semana.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Día</th>
                    <th scope="col">Receta</th>
                  </tr>
                </thead>
                <tbody>
                  {weekAssignments.map((item) => (
                    <tr key={item.date}>
                      <td className="text-capitalize">{item.dayName}</td>
                      <td>{item.recipeName}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </div>

          <div className="col-12 col-lg-6">
            <Card className="h-100 shadow-sm">
              <Card.Header as="h2" className="h6">
                <span>Lista de la compra</span>
              </Card.Header>
              <Table responsive striped hover className="mb-0 align-middle">
                <caption className="px-3 text-muted">
                  Cantidades ajustadas a tu familia ({user?.familySize ?? 1}{' '}
                  persona/s).
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Ingrediente</th>
                    <th scope="col" className="text-end">
                      Cantidad
                    </th>
                    <th scope="col">Unidad</th>
                  </tr>
                </thead>
                <tbody>
                  {result.shoppingList.map((item) => (
                    <tr key={item.ingredientId}>
                      <td>{item.ingredientName}</td>
                      <td className="text-end">{item.totalQuantity}</td>
                      <td>{item.unitName}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div className="d-flex justify-content-end p-3">
                <Button
                  variant="success"
                  onClick={handleShareWhatsApp}
                  aria-label="Compartir la lista de la compra por WhatsApp"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    aria-hidden="true"
                    className="me-1"
                  >
                    <path d="M13.601 2.326A7.85 7.85 0 0 0 8.5 0C4.36 0 .978 3.383.978 7.522c0 1.337.348 2.622.985 3.753L0 16l4.866-1.27a7.9 7.9 0 0 0 3.634.92h.003c4.14 0 7.522-3.383 7.522-7.522 0-2.009-.783-3.897-2.2-5.302zM8.5 14.52h-.002a6.6 6.6 0 0 1-3.36-.92l-.24-.143-2.49.654.665-2.43-.157-.25a6.6 6.6 0 0 1-1.013-3.51c0-3.647 2.97-6.613 6.62-6.613 1.768 0 3.43.69 4.678 1.943a6.58 6.58 0 0 1 1.939 4.675c0 3.647-2.97 6.614-6.662 6.614zm3.636-4.958c-.199-.1-1.176-.58-1.358-.647-.182-.066-.315-.1-.447.1-.132.198-.514.646-.63.78-.115.132-.23.149-.428.05-.198-.1-.837-.308-1.593-.985-.59-.525-.987-1.174-1.102-1.372-.115-.198-.012-.305.088-.404.087-.087.198-.23.297-.346.1-.115.132-.198.198-.33.066-.132.033-.247-.017-.346-.05-.1-.446-1.074-.61-1.47-.16-.384-.324-.332-.446-.339-.115-.006-.247-.007-.38-.007a.73.73 0 0 0-.53.247c-.182.198-.696.68-.696 1.658s.712 1.923.811 2.057c.1.132 1.4 2.135 3.39 2.994.474.204.844.326 1.132.417.475.151.907.13 1.249.08.381-.057 1.176-.48 1.342-.945.166-.464.166-.863.117-.945-.05-.082-.182-.132-.38-.231z" />
                  </svg>
                  Compartir por WhatsApp
                </Button>
              </div>
            </Card>
          </div>
        </Row>
      )}
    </div>
  );
}