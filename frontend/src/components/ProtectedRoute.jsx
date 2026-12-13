import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getHomeRouteByRole, useAuth } from '../context/AuthContext';
import { Loading } from './Loading';

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loading message="Verificando sesión..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    return <Navigate to={getHomeRouteByRole(user.rol)} replace />;
  }

  return children || <Outlet />;
}
