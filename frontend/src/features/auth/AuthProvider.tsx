import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '../../api/auth';
import { onSessionEnded, onTokenChangedInOtherTab, tokenStorage } from '../../api/client';
import { queryKeys } from '../../api/queryKeys';
import type { UserLoginRequest } from '../../api/types';
import { usersApi } from '../../api/users';
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext';

/**
 * Single source of truth for "who is logged in". The user comes from GET /users/me (cached by
 * TanStack Query); the JWT itself stays inside the API client. Other tabs are followed through
 * localStorage events, so logging out in one tab logs out everywhere.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [hasSession, setHasSession] = useState(() => tokenStorage.get() !== null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const me = useQuery({
    queryKey: queryKeys.me,
    queryFn: usersApi.me,
    enabled: hasSession,
    staleTime: 5 * 60_000,
  });

  // Drop the session and every cached response of the previous user.
  const forget = useCallback(
    (expired: boolean) => {
      setHasSession(false);
      setSessionExpired(expired);
      queryClient.clear();
    },
    [queryClient],
  );

  useEffect(() => onSessionEnded(() => forget(true)), [forget]);

  useEffect(
    () =>
      onTokenChangedInOtherTab((token) => {
        if (!token) {
          forget(false);
        } else if (!hasSession) {
          setHasSession(true);
          setSessionExpired(false);
        }
        // A refreshed token in another tab needs nothing: the API client reads it on each request.
      }),
    [forget, hasSession],
  );

  const login = useCallback(
    async (credentials: UserLoginRequest) => {
      await authApi.login(credentials);
      queryClient.clear();
      // Load the profile before flipping the state, so guards go straight to "authenticated".
      await queryClient.prefetchQuery({ queryKey: queryKeys.me, queryFn: usersApi.me });
      setSessionExpired(false);
      setHasSession(true);
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      forget(false);
    }
  }, [forget]);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } finally {
      forget(false);
    }
  }, [forget]);

  const clearSession = useCallback(() => {
    authApi.clearSession();
    forget(false);
  }, [forget]);

  const status: AuthStatus = !hasSession ? 'guest' : me.isPending ? 'loading' : 'authenticated';

  const value = useMemo<AuthContextValue>(
    () => ({ status, user: me.data, sessionExpired, login, logout, logoutAll, clearSession }),
    [status, me.data, sessionExpired, login, logout, logoutAll, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
