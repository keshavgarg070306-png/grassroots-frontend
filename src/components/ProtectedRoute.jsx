import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Wraps a route and enforces:
 *  1. User must be authenticated → else redirect to /login
 *  2. User must have the required role (if `role` prop is supplied) → else redirect to /login
 */
export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    if (user?.role === 'ATHLETE') return <Navigate to="/athlete/dashboard" replace />;
    if (user?.role === 'SCOUT')   return <Navigate to="/scout/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
}
