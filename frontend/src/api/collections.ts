import { apiClient } from './client';
import type { GamePage, GameRequest, GameResponse, PageRequest } from './types';

/** The logged-in user's collection (CollectionController, /collections/me). */
export const collectionsApi = {
  mine(page: PageRequest = {}): Promise<GamePage> {
    return apiClient.get<GamePage>('/collections/me', { query: { ...page } });
  },

  /** Adds a catalog game; 201 with the game. */
  addGame(gameId: number): Promise<GameResponse> {
    return apiClient.post<GameResponse>(`/collections/me/games/${gameId}`);
  },

  /**
   * Creates a private game and adds it. multipart/form-data: part "game" is JSON, part "file"
   * an optional cover image (the browser sets the multipart boundary itself).
   */
  addManualGame(game: GameRequest, cover?: Blob): Promise<GameResponse> {
    const form = new FormData();
    form.append('game', new Blob([JSON.stringify(game)], { type: 'application/json' }));
    if (cover) form.append('file', cover);
    return apiClient.post<GameResponse>('/collections/me/games/manual', form);
  },

  /** Removes the game from the collection (the game itself stays); 204. */
  removeGame(gameId: number): Promise<void> {
    return apiClient.delete<void>(`/collections/me/games/${gameId}`);
  },
};
