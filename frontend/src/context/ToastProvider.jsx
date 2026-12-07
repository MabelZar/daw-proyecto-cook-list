import { useCallback, useState } from 'react';
import ToastStack from '../components/ToastStack';
import { ToastContext } from './ToastContext';

const TOAST_DURATION_MS = 4000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback((variant, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((list) => [...list, { id, variant, message }]);
    window.setTimeout(() => {
      setToasts((list) => list.filter((toast) => toast.id !== id));
    }, TOAST_DURATION_MS);
  }, []);

  const showSuccess = useCallback((message) => push('success', message), [push]);
  const showError = useCallback((message) => push('danger', message), [push]);
  const showInfo = useCallback((message) => push('info', message), [push]);

  return (
    <ToastContext.Provider value={{ showSuccess, showError, showInfo }}>
      {children}
      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}
