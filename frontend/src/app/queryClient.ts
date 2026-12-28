import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/client';

/** 4xx means "our request is wrong" (or 401 after a failed refresh): retrying won't help. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failureCount < 2;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: shouldRetry,
    },
    mutations: {
      retry: false,
    },
  },
});
