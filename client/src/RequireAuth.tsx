import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Gate for every page that needs a logged-in worker. Shows nothing
// while restoring a stored session (avoids a flash-redirect to
// /login), then either renders the protected routes or bounces away.
export default function RequireAuth() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}
