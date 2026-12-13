import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Loading } from './components/Loading';
import { ProtectedRoute } from './components/ProtectedRoute';
import { getHomeRouteByRole, useAuth } from './context/AuthContext';
import { AdminEnrollPage } from './pages/AdminEnrollPage';
import { AdminEventDetailPage } from './pages/AdminEventDetailPage';
import { AdminEventsPage } from './pages/AdminEventsPage';
import { AdminParticipantsPage } from './pages/AdminParticipantsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { EventFormPage } from './pages/EventFormPage';
import { EventsCatalogPage } from './pages/EventsCatalogPage';
import { LoginPage } from './pages/LoginPage';
import { MyEventsPage } from './pages/MyEventsPage';

function HomeRedirect() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Loading message="Cargando aplicación..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getHomeRouteByRole(user.rol)} replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Rutas de Participante */}
      <Route element={<ProtectedRoute allowedRoles={['PARTICIPANTE']} />}>
        <Route element={<Layout />}>
          <Route path="/eventos" element={<EventsCatalogPage />} />
          <Route path="/eventos/:id" element={<EventDetailPage />} />
          <Route path="/mis-eventos" element={<MyEventsPage />} />
        </Route>
      </Route>

      {/* Rutas de Administrador */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<Layout />}>
          <Route path="/admin/eventos" element={<AdminEventsPage />} />
          <Route path="/admin/eventos/nuevo" element={<EventFormPage />} />
          <Route path="/admin/eventos/:id/editar" element={<EventFormPage />} />
          <Route path="/admin/eventos/:id" element={<AdminEventDetailPage />} />
          <Route
            path="/admin/participantes"
            element={<AdminParticipantsPage />}
          />
          <Route path="/admin/inscribir" element={<AdminEnrollPage />} />
        </Route>
      </Route>

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default App;
