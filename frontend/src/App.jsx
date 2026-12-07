import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import ForbiddenPage from './pages/ForbiddenPage';
import PlaceholderPage from './pages/PlaceholderPage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          {/* Publicas */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Privadas (Usuario autenticado) */}
          <Route
            path="/recetas"
            element={
              <ProtectedRoute>
                <PlaceholderPage
                  title="Mis recetas"
                  description="Se implementara en la Fase 2: catalogo publico y CRUD de recetas propias."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/menu-semanal"
            element={
              <ProtectedRoute>
                <PlaceholderPage
                  title="Menu semanal"
                  description="Se implementara en la Fase 3: planificacion semanal y lista de la compra."
                />
              </ProtectedRoute>
            }
          />

          {/* Administracion */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <PlaceholderPage
                  title="Panel de administracion"
                  description="Se implementara en la Fase 4: gestion global de recetas y usuarios."
                />
              </AdminRoute>
            }
          />

          {/* Errores */}
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}
