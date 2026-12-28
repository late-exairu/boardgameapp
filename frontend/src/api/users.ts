import { apiClient } from './client';
import type { ChangePasswordRequest, UserAvatarResponse, UserProfile, UserUpdateRequest } from './types';

export const usersApi = {
  /** GET /users/me — the logged-in user's profile. */
  me(): Promise<UserProfile> {
    return apiClient.get<UserProfile>('/users/me');
  },

  /** PATCH /users/me — returns the updated profile. 409 if the nickname is taken. */
  updateMe(data: UserUpdateRequest): Promise<UserProfile> {
    return apiClient.patch<UserProfile>('/users/me', data);
  },

  /**
   * PATCH /users/me/password — 204. The backend then ends every session of the user
   * (refresh tokens revoked, cookie deleted), so the app must log in again.
   */
  changePassword(data: ChangePasswordRequest): Promise<void> {
    return apiClient.patch<void>('/users/me/password', data);
  },

  /**
   * POST /users/me/avatar — multipart with a "file" part (JPG/PNG, up to 10 MB).
   * The OpenAPI spec shows a JSON body here, but the endpoint takes @RequestParam MultipartFile.
   */
  uploadAvatar(file: Blob): Promise<UserAvatarResponse> {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post<UserAvatarResponse>('/users/me/avatar', form);
  },

  /** DELETE /users/me/avatar — 204. */
  deleteAvatar(): Promise<void> {
    return apiClient.delete<void>('/users/me/avatar');
  },
};
