import { createContext, useContext } from 'react';
import type { UserLoginRequest, UserProfile } from '../../api/types';

/**
 * - loading: a token exists and the profile (GET /users/me) is being loaded
 * - authenticated: logged in; `user` may be missing only if /users/me failed for a non-auth reason
 * - guest: not logged in
 */
export type AuthStatus = 'loading' | 'authenticated' | 'guest';

export interface AuthContextValue {
  status: AuthStatus;
  user: UserProfile | undefined;
  /** True when the session ended on its own (refresh failed) — guards send the user to log in. */
  sessionExpired: boolean;
  login: (credentials: UserLoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  /** Forget the session without calling the backend (e.g. after a password reset). */
  clearSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
