import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Form, InputGroup, Row, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../context/useToast';
import { getCategories, getIngredients, getRecipeByIdAdmin, createRecipeAdmin, updateRecipeAdmin } from '../../services/recipeService';
import { getErrorMessage, getFieldErrors } from '../../services/errorUtils';

const EMPTY_LINE = { ingredientId: '', quantity: '' };

// Formulario de receta para administradores, contra los endpoints
// /recipes (create/update): la receta queda publica (user_id NULL)
export default function AdminRecipeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [categories, setCategories] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [validated, setValidated] = useState(false);

  const [header, setHeader] = useState({
    name: '',
    categoryId: '',
    description: '',
    preparationMinutes: '',
  });
  const [lines, setLines] = useState([{ ...EMPTY_LINE }]);

  useEffect(() => {
    let active = true;
    Promise.all([getCategories(), getIngredients()])
      .then(([cats, ings]) => {
        if (!active) return;
        setCategories(cats);
        setIngredients(ings);
      })
      .catch((err) => active && setFormError(getErrorMessage(err)))
      .finally(() => active && setIsLoadingCatalog(false));
    return () => {
      active = false;
    };
  }, []);

  // En modo edicion: cargar la receta con sus lineas de ingredientes
  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    getRecipeByIdAdmin(id)
      .then((recipe) => {
        if (!active) return;
        setHeader({
          name: recipe.name,
          categoryId: String(recipe.categoryId),
          description: recipe.description || '',
          preparationMinutes: String(recipe.preparationMinutes),
        });
        setLines(
          recipe.ingredients.map((line) => ({
            ingredientId: String(line.ingredientId),
            quantity: String(line.quantity),
          }))
        );
      })
      .catch((err) => {
        if (active) {
          showError(getErrorMessage(err));
          navigate('/admin/recetas', { replace: true });
        }
      });
    return () => {
      active = false;
    };
  }, [id, isEdit, navigate, showError]);

  const handleHeaderChange = (e) => {
    setHeader({ ...header, [e.target.name]: e.target.value });
  };

  const handleLineChange = (index, field, value) => {
    setLines(lines.map((line, i) => (i === index ? { ...line, [field]: value } : line)));
  };

  const addLine = () => setLines([...lines, { ...EMPTY_LINE }]);

  const removeLine = (index) => setLines(lines.filter((_, i) => i !== index));

  const ingredientUnit = (ingredientId) =>
    ingredients.find((ing) => String(ing.id) === String(ingredientId))?.unitSymbol;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setFieldErrors({});
    setFormError(null);

    if (!form.checkValidity()) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    // No se permite el mismo ingrediente en dos lineas (PK compuesta en BD)
    const seen = new Set();
    for (let i = 0; i < lines.length; i++) {
      if (seen.has(lines[i].ingredientId)) {
        setFieldErrors({ [`ingredientCreateDtos[${i}].ingredientId`]: 'Este ingrediente ya está en la receta.' });
        setFormError('No puedes añadir el mismo ingrediente dos veces. Elimina la línea repetida.');
        return;
      }
      seen.add(lines[i].ingredientId);
    }

    const payload = {
      name: header.name,
      categoryId: Number(header.categoryId),
      description: header.description || null,
      preparationMinutes: Number(header.preparationMinutes),
      ingredientCreateDtos: lines.map((line) => ({
        ingredientId: Number(line.ingredientId),
        quantity: Number(line.quantity),
      })),
    };

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await updateRecipeAdmin(id, payload);
        showSuccess('Receta actualizada correctamente.');
      } else {
        await createRecipeAdmin(payload);
        showSuccess('Receta publica creada correctamente.');
      }
      navigate('/admin/recetas');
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

  const lineError = (index, field) =>
    fieldErrors[`ingredientCreateDtos[${index}].${field}`] ||
    fieldErrors[`ingredientCreateDtos${index}${field}`] ||
    fieldErrors[field];

  if (isLoadingCatalog) {
    return (
      <div className="text-center py-5">
        <Spinner role="status" aria-hidden="true" />
        <p className="mt-2 text-muted">Cargando formulario…</p>
      </div>
    );
  }

  return (
    <Row className="justify-content-center">
      <Col lg={11} xl={10}>
        <Card className="shadow-sm">
          <Card.Body className="p-4">
            <h2 className="h4 mb-1">{isEdit ? 'Editar receta' : 'Nueva receta (admin)'}</h2>
            <p className="text-muted mb-4">
              Las recetas creadas desde el panel son publicas para todos los usuarios.
            </p>

            {formError && <Alert variant="danger">{formError}</Alert>}

            <Form noValidate validated={validated} onSubmit={handleSubmit}>
              <fieldset disabled={isSubmitting}>
                <Row>
                  <Col md={8}>
                    <Form.Group className="mb-3" controlId="adminRecipeName">
                      <Form.Label>Nombre de la receta</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={header.name}
                        onChange={handleHeaderChange}
                        required
                        maxLength={150}
                        placeholder="Ej. Lentejas con arroz"
                      />
                      <Form.Control.Feedback type="invalid">
                        El nombre es obligatorio (max. 150 caracteres).
                      </Form.Control.Feedback>
                      {fieldErrors.name && (
                        <div className="small text-danger mt-1">{fieldErrors.name}</div>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3" controlId="adminRecipeCategory">
                      <Form.Label>Categoria</Form.Label>
                      <Form.Select
                        name="categoryId"
                        value={header.categoryId}
                        onChange={handleHeaderChange}
                        required
                      >
                        <option value="">Selecciona…</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        Selecciona una categoria.
                      </Form.Control.Feedback>
                      {fieldErrors.categoryId && (
                        <div className="small text-danger mt-1">{fieldErrors.categoryId}</div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={8}>
                    <Form.Group className="mb-3" controlId="adminRecipeDescription">
                      <Form.Label>Descripcion (opcional)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        name="description"
                        value={header.description}
                        onChange={handleHeaderChange}
                        placeholder="Breve descripcion de la receta…"
                      />
                      {fieldErrors.description && (
                        <div className="small text-danger mt-1">{fieldErrors.description}</div>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3" controlId="adminRecipeMinutes">
                      <Form.Label>Minutos de preparacion</Form.Label>
                      <Form.Control
                        type="number"
                        name="preparationMinutes"
                        value={header.preparationMinutes}
                        onChange={handleHeaderChange}
                        required
                        min={1}
                        placeholder="Ej. 30"
                      />
                      <Form.Control.Feedback type="invalid">
                        Indica los minutos (minimo 1).
                      </Form.Control.Feedback>
                      {fieldErrors.preparationMinutes && (
                        <div className="small text-danger mt-1">
                          {fieldErrors.preparationMinutes}
                        </div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                <hr />
                <h3 className="h5 mb-3">Ingredientes</h3>

                {lines.map((line, index) => {
                  const quantityError = lineError(index, 'quantity');
                  const ingredientError = lineError(index, 'ingredientId');
                  return (
                    <Row key={index} className="align-items-start g-2 mb-2">
                      <Col xs={12} md={6}>
                        <Form.Label className={index === 0 ? '' : 'visually-hidden'}>
                          Ingrediente
                        </Form.Label>
                        <Form.Select
                          value={line.ingredientId}
                          onChange={(e) => handleLineChange(index, 'ingredientId', e.target.value)}
                          required
                          aria-label={`Ingrediente ${index + 1}`}
                          isInvalid={Boolean(ingredientError)}
                        >
                          <option value="">Selecciona un ingrediente…</option>
                          {ingredients.map((ing) => (
                            <option
                              key={ing.id}
                              value={ing.id}
                              disabled={
                                lines.some(
                                  (line, i) => i !== index && line.ingredientId === String(ing.id)
                                )
                              }
                            >
                              {ing.name} ({ing.unitName})
                            </option>
                          ))}
                        </Form.Select>
                        {ingredientError && (
                          <div className="small text-danger mt-1">{ingredientError}</div>
                        )}
                      </Col>
                      <Col xs={8} sm={9} md={4}>
                        <Form.Label className={index === 0 ? '' : 'visually-hidden'}>
                          Cantidad
                        </Form.Label>
                        <InputGroup>
                          <Form.Control
                            type="number"
                            min="1"
                            step="1"
                            value={line.quantity}
                            onChange={(e) => handleLineChange(index, 'quantity', e.target.value)}
                            required
                            aria-label={`Cantidad ${index + 1}`}
                            className="text-end"
                            isInvalid={Boolean(quantityError)}
                            placeholder="Cantidad"
                          />
                          <InputGroup.Text>
                            {ingredientUnit(line.ingredientId) || '—'}
                          </InputGroup.Text>
                        </InputGroup>
                        {quantityError && (
                          <div className="small text-danger mt-1">{quantityError}</div>
                        )}
                      </Col>
                      <Col xs={4} sm={3} md={2}>
                        <Button
                          variant="outline-danger"
                          onClick={() => removeLine(index)}
                          disabled={lines.length === 1}
                          aria-label={`Eliminar ingrediente ${index + 1}`}
                          className="w-100"
                        >
                          ✕
                        </Button>
                      </Col>
                    </Row>
                  );
                })}

                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={addLine}
                  className="mb-4"
                  type="button"
                >
                  + Anadir ingrediente
                </Button>
              </fieldset>

              <div className="d-flex gap-2 justify-content-end">
                <Button variant="secondary" onClick={() => navigate('/admin/recetas')} type="button">
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    />
                  )}
                  {isEdit ? 'Guardar cambios' : 'Crear receta'}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
