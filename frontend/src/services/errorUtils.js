/**
 * Mapeo centralizado de errores HTTP a mensajes legibles.
 * El backend responde con ProblemDetail (RFC 9457): { title, detail, errors }.
 * Nunca se muestra [object Object] ni trazas técnicas al usuario.
 */

const DEFAULT_ERROR = 'Ha ocurrido un error inesperado. Inténtalo de nuevo.';

export function getErrorMessage(error) {
  if (!error) return DEFAULT_ERROR;

  // Corte de red o timeout: no hay respuesta del servidor
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'El servidor ha tardado demasiado en responder. Inténtalo de nuevo.';
    }
    return 'No se ha podido conectar con el servidor. Comprueba tu conexión.';
  }

  const { status, data } = error.response;
  const detail = data?.detail;

  switch (status) {
    case 401:
      return detail || 'Credenciales incorrectas. Comprueba tu email y contraseña.';
    case 403:
      return detail || 'No tienes permisos para realizar esta acción.';
    case 404:
      return detail || 'No se ha encontrado el recurso solicitado.';
    case 409:
      return detail || 'Ya existe un registro con esos datos.';
    case 422:
      return detail || 'Revisa los datos del formulario.';
    default:
      return detail || 'Error del servidor. Inténtalo más tarde.';
  }
}

/**
 * Convierte el array de errores 422 del backend
 * [{ field, message }] → { campo: mensaje }
 * para vincular cada error a su input en el formulario.
 */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) return null;

  return errors.reduce((acc, item) => {
    if (item?.field) {
      acc[item.field] = item.message || 'Valor no válido.';
    }
    return acc;
  }, {});
}
