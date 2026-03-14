import { Navigate, useLocation } from 'react-router-dom';
import { routes } from '../app/routes';
import { useAuth } from './useAuth';

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={routes.login} replace state={{ from: location }} />;
  }

  return children;
}
