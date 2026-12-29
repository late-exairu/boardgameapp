import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { gamesApi } from '../../api/games';
import { queryKeys } from '../../api/queryKeys';
import type { PageRequest } from '../../api/types';

/** Public catalog page by page (screen 2.3 will use it). */
export function useGames(page: PageRequest = {}) {
  return useQuery({
    queryKey: queryKeys.games.list(page),
    queryFn: () => gamesApi.list(page),
    placeholderData: keepPreviousData,
  });
}

/** Catalog search; does nothing until there is a non-blank title (the backend rejects blanks). */
export function useGameSearch(title: string, page: PageRequest = {}) {
  const query = title.trim();
  return useQuery({
    queryKey: queryKeys.games.search(query, page),
    queryFn: () => gamesApi.search(query, page),
    enabled: query.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useGame(id: number) {
  return useQuery({ queryKey: queryKeys.games.detail(id), queryFn: () => gamesApi.byId(id) });
}
