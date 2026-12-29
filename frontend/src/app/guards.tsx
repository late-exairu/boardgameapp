import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../features/auth/authContext';
import { afterAuthPath, paths } from './paths';

export function RequireAuth() {
  const { status, sessionExpired } = useAuth();
  if (status === 'loading') return null;
  if (status === 'guest') return <Navigate to={sessionExpired ? paths.login : paths.welcome} replace />;
  return <Outlet />;
}

/** Welcome / log in / sign up make no sense for a logged-in user. */
export function GuestOnly() {
  const { status } = useAuth();
  if (status === 'loading') return null;
  if (status === 'authenticated') return <Navigate to={afterAuthPath} replace />;
  return <Outlet />;
}
