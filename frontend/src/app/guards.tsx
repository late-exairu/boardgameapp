import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../features/auth/authContext';
import { hasSeenOnboarding } from '../features/onboarding/onboarding';
import { afterAuthPath, onboardingStepPath, paths } from './paths';

/** Expired session → log in; first visit → onboarding; otherwise → Welcome. */
function guestEntryPath(sessionExpired: boolean): string {
  if (sessionExpired) return paths.login;
  return hasSeenOnboarding() ? paths.welcome : onboardingStepPath(1);
}

export function RequireAuth() {
  const { status, sessionExpired } = useAuth();
  if (status === 'loading') return null;
  if (status === 'guest') return <Navigate to={guestEntryPath(sessionExpired)} replace />;
  return <Outlet />;
}

/** Onboarding / welcome / log in / sign up make no sense for a logged-in user. */
export function GuestOnly() {
  const { status } = useAuth();
  if (status === 'loading') return null;
  if (status === 'authenticated') return <Navigate to={afterAuthPath} replace />;
  return <Outlet />;
}
