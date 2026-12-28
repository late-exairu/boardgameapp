import type { GameResponse } from '../../api/types';

/** "1–4", "2" or null when the backend has no player counts. */
export function formatPlayers({ minPlayers, maxPlayers }: Pick<GameResponse, 'minPlayers' | 'maxPlayers'>): string | null {
  if (minPlayers && maxPlayers) return minPlayers === maxPlayers ? `${minPlayers}` : `${minPlayers}–${maxPlayers}`;
  return minPlayers ? `${minPlayers}+` : maxPlayers ? `≤${maxPlayers}` : null;
}

export type CollectionSort = 'recent' | 'title';

/** Filters by title (case-insensitive) and sorts; "recent" keeps the backend order. */
export function filterAndSortGames(games: GameResponse[], search: string, sort: CollectionSort): GameResponse[] {
  const query = search.trim().toLocaleLowerCase();
  const filtered = query ? games.filter((game) => game.title.toLocaleLowerCase().includes(query)) : games;
  return sort === 'title' ? [...filtered].sort((a, b) => a.title.localeCompare(b.title)) : filtered;
}
