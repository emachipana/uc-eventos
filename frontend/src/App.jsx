import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Loading } from './components/Loading';
import { ProtectedRoute } from './components/ProtectedRoute';
import { getHomeRouteByRole, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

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
          <Route
            path="/eventos"
            element={<PlaceholderPage title="Usuario · Catálogo de eventos" />}
          />
          <Route
            path="/eventos/:id"
            element={<PlaceholderPage title="Usuario · Detalle e inscripción" />}
          />
          <Route
            path="/mis-eventos"
            element={<PlaceholderPage title="Usuario · Mis eventos" />}
          />
        </Route>
      </Route>

      {/* Rutas de Administrador */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<Layout />}>
          <Route
            path="/admin/eventos"
            element={<PlaceholderPage title="Admin · Eventos" />}
          />
          <Route
            path="/admin/eventos/nuevo"
            element={<PlaceholderPage title="Admin · Registrar evento" />}
          />
          <Route
            path="/admin/eventos/:id/editar"
            element={<PlaceholderPage title="Admin · Actualizar evento" />}
          />
          <Route
            path="/admin/eventos/:id"
            element={<PlaceholderPage title="Admin · Detalle del evento e inscritos" />}
          />
          <Route
            path="/admin/participantes"
            element={<PlaceholderPage title="Admin · Participantes" />}
          />
          <Route
            path="/admin/inscribir"
            element={
              <PlaceholderPage title="Admin · Inscribir participante en evento" />
            }
          />
        </Route>
      </Route>

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default App;
