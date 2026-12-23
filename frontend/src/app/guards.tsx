import { Navigate, Outlet } from 'react-router';
import { authApi } from '../api/auth';
import { afterAuthPath, paths } from './paths';

// Auth state is just "is a JWT stored"; token expiry is not checked on the client yet.

export function RequireAuth() {
  return authApi.isAuthenticated() ? <Outlet /> : <Navigate to={paths.welcome} replace />;
}

/** Welcome / log in / sign up make no sense for a logged-in user. */
export function GuestOnly() {
  return authApi.isAuthenticated() ? <Navigate to={afterAuthPath} replace /> : <Outlet />;
}
