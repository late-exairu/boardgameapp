import type { PageRequest } from './types';

/** All TanStack Query keys in one place, so invalidation can't miss a typo. */
export const queryKeys = {
  me: ['users', 'me'] as const,
  games: {
    all: ['games'] as const,
    list: (page: PageRequest) => ['games', 'list', page] as const,
    search: (title: string, page: PageRequest) => ['games', 'search', title, page] as const,
    detail: (id: number) => ['games', 'detail', id] as const,
  },
  collection: {
    all: ['collection'] as const,
    mine: (page: PageRequest) => ['collection', 'me', page] as const,
  },
};
