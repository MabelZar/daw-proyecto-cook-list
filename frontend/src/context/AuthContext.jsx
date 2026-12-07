import { useCallback, useMemo, useState } from 'react';
import { apiClient, TOKEN_KEY } from '../services/apiClient';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cooklist_user')) || null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const persist = useCallback((userData, token) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem('cooklist_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const login = useCallback(
    async (email, password) => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await apiClient.post('/auth/login', { email, password });
        // API Hito 2: { token, tokenType, expiresIn, user } con user.roleName
        persist(data.user, data.token);
        return { success: true };
      } catch (err) {
        const message =
          err.response?.data?.message ||
          err.response?.data?.detail ||
          'Credenciales incorrectas. Comprueba tu email y contraseña.';
        setError(message);
        return { success: false, error: message };
      } finally {
        setIsLoading(false);
      }
    },
    [persist]
  );

  const register = useCallback(
    async (payload) => {
      setIsLoading(true);
      setError(null);
      try {
        // API Hito 2: el registro es POST /users/create-customer y no devuelve token
        const { data } = await apiClient.post('/users/create-customer', payload);
        return { success: true, data };
      } catch (err) {
        // Validacion Spring: { field: "mensaje" } por cada campo invalido
        setError(err.response?.data?.message || 'No se pudo completar el registro.');
        return {
          success: false,
          fieldErrors: err.response?.data?.errors || null,
          status: err.response?.status,
        };
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // aunque falle el logout en el servidor, limpiamos la sesion local
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('cooklist_user');
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.roleName === 'ADMIN',
      isLoading,
      error,
      login,
      register,
      logout,
    }),
    [user, isLoading, error, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
