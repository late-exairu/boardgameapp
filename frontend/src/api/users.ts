import { apiClient } from './client';
import type { UserProfile } from './types';

export const usersApi = {
  /** GET /users/me — the logged-in user's profile. */
  me(): Promise<UserProfile> {
    return apiClient.get<UserProfile>('/users/me');
  },
};
