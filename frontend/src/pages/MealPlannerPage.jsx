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

const STORAGE_KEY = 'cooklist_mealplan';
const DAY_NAMES = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

// Devuelve la fecha (local, sin desfase UTC) en formato YYYY-MM-DD
function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Lunes de la semana a la que pertenece la fecha dada
function getMonday(date) {
  const result = new Date(date);
  const day = (result.getDay() + 6) % 7; // domingo=6
  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);
  return result;
}

function addWeeks(monday, weeks) {
  const next = new Date(monday);
  next.setDate(next.getDate() + weeks * 7);
  return next;
}

function formatDay(date) {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

function formatWeekRange(monday) {
  const sunday = addWeeks(monday, 1);
  sunday.setDate(sunday.getDate() - 1);
  const fmt = new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
  });
  return `${fmt.format(monday)} – ${fmt.format(sunday)}`;
}

// Menú: { 'YYYY-MM-DD': [{ id, recipeId, recipeName }] } por día
function loadPlan() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export default function MealPlannerPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [recipes, setRecipes] = useState(null);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [monday, setMonday] = useState(() => getMonday(new Date()));
  const [plan, setPlan] = useState(loadPlan);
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

  const weekDays = useMemo(
    () =>
      DAY_NAMES.map((name, index) => {
        const date = addWeeks(monday, 0);
        date.setDate(date.getDate() + index);
        return { name, date, iso: toISODate(date) };
      }),
    [monday]
  );

  const weekAssignments = useMemo(() => {
    const list = [];
    weekDays.forEach(({ iso, name, date }) => {
      (plan[iso] || []).forEach((item) => {
        list.push({ ...item, date: iso, dayName: name, dateObj: date });
      });
    });
    return list;
  }, [plan, weekDays]);

  // Persistencia local del plan (el cálculo siempre es del servidor)
  const updatePlan = (updater) => {
    setPlan((prev) => {
      const next = updater(prev);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleAdd = (iso) => {
    const recipeId = Number(selections[iso]);
    if (!recipeId) return;
    const recipe = recipes.find((r) => r.id === recipeId);
    updatePlan((prev) => ({
      ...prev,
      [iso]: [
        ...(prev[iso] || []),
        { id: Date.now(), recipeId, recipeName: recipe.name },
      ],
    }));
    setSelections((prev) => ({ ...prev, [iso]: '' }));
    setResult(null);
  };

  const handleRemove = (iso, itemId) => {
    updatePlan((prev) => ({
      ...prev,
      [iso]: (prev[iso] || []).filter((item) => item.id !== itemId),
    }));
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

  const sortedWeekAssignments = useMemo(
    () =>
      [...weekAssignments].sort((a, b) => a.date.localeCompare(b.date)),
    [weekAssignments]
  );

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 mb-0">Menú semanal</h1>
        <p className="text-muted mb-0">
          Asigna recetas a los días de la semana y calcula tu lista de la compra.
        </p>
      </div>

      {/* Selector de semana */}
      <Card className="mb-4 shadow-sm">
        <Card.Body className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <Button
            variant="outline-secondary"
            onClick={() => setMonday((m) => addWeeks(m, -1))}
            aria-label="Semana anterior"
          >
            ← Anterior
          </Button>
          <p className="h6 mb-0 text-capitalize" aria-live="polite">
            {formatWeekRange(monday)}
          </p>
          <Button
            variant="outline-secondary"
            onClick={() => setMonday((m) => addWeeks(m, 1))}
            aria-label="Semana siguiente"
          >
            Siguiente →
          </Button>
        </Card.Body>
      </Card>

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
              weekDays.map(({ name, date, iso }) => {
                const dayItems = plan[iso] || [];
                const label = `receta-${iso}`;
                return (
                  <Form.Group
                    key={iso}
                    controlId={label}
                    className="mb-3 border-bottom pb-3 last-border-0"
                  >
                    <Form.Label className="d-block">
                      <strong className="text-capitalize">{name}</strong>{' '}
                      <span className="text-muted">
                        {formatDay(date)}
                      </span>
                    </Form.Label>
                    <InputGroup>
                      <Form.Select
                        value={selections[iso] || ''}
                        onChange={(e) =>
                          setSelections((prev) => ({
                            ...prev,
                            [iso]: e.target.value,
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
                        onClick={() => handleAdd(iso)}
                        disabled={!selections[iso]}
                      >
                        Añadir
                      </Button>
                    </InputGroup>
                    {dayItems.length > 0 && (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {dayItems.map((item) => (
                          <Badge
                            key={item.id}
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
                              onClick={() => handleRemove(iso, item.id)}
                            >
                              ×
                            </Button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </Form.Group>
                );
              })}
          </Card.Body>
          <Card.Footer className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span className="text-muted small">
              {weekAssignments.length === 0
                ? 'Sin asignaciones en esta semana.'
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
                  Menú de la semana del {formatWeekRange(monday)}.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Día</th>
                    <th scope="col">Receta</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedWeekAssignments.map((item) => (
                    <tr key={`${item.date}-${item.id}`}>
                      <td className="text-capitalize">
                        {item.dayName}{' '}
                        <span className="text-muted">
                          {formatDay(item.dateObj)}
                        </span>
                      </td>
                      <td>{item.recipeName}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </div>

          <div className="col-12 col-lg-6">
            <Card className="h-100 shadow-sm">
              <Card.Header
                as="h2"
                className="h6 d-flex justify-content-between align-items-center"
              >
                <span>Lista de la compra</span>
                <Badge bg="light" text="dark">
                  familySize: {user?.familySize ?? 1}
                </Badge>
              </Card.Header>
              <Table responsive striped hover className="mb-0 align-middle">
                <caption className="px-3 text-muted">
                  Cantidades ajustadas a tu familia ({user?.familySize ?? 1}{' '}
                  persona/s).
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Ingrediente</th>
                    <th scope="col">Cantidad</th>
                    <th scope="col">Unidad</th>
                  </tr>
                </thead>
                <tbody>
                  {result.shoppingList.map((item) => (
                    <tr key={item.ingredientId}>
                      <td>{item.ingredientName}</td>
                      <td>{item.totalQuantity}</td>
                      <td>{item.unitName}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </div>
        </Row>
      )}
    </div>
  );
}
