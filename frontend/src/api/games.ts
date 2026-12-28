import { apiClient } from './client';
import type { GamePage, GameResponse, PageRequest } from './types';

/** Public game catalog (GameController, all endpoints need a logged-in user). */
export const gamesApi = {
  list(page: PageRequest = {}): Promise<GamePage> {
    return apiClient.get<GamePage>('/games', { query: { ...page } });
  },

  /** Case-insensitive search by part of the title (1–255 chars). */
  search(title: string, page: PageRequest = {}): Promise<GamePage> {
    return apiClient.get<GamePage>('/games/search', { query: { title, ...page } });
  },

  byId(id: number): Promise<GameResponse> {
    return apiClient.get<GameResponse>(`/games/${id}`);
  },
};
