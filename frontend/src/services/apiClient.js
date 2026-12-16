import axios from 'axios';

export const TOKEN_KEY = 'cooklist_token';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Interceptor de petición: inyección del token de sesión
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta: tratamiento centralizado del 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Solo se expulsa si ya había sesión iniciada (token guardado):
      // un 401 del login es "credenciales incorrectas", no sesión caducada
      const hadSession = Boolean(localStorage.getItem(TOKEN_KEY));
      if (hadSession) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('cooklist_user');
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);
