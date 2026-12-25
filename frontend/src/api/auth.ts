import { apiClient, tokenStorage } from './client';
import type {
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest,
  UserResponse,
} from './types';

// Auth endpoints are called without the Bearer token (`auth: false`): an expired JWT would make the
// backend answer 401 even on these public endpoints. The refresh token is an HttpOnly cookie.
export const authApi = {
  /** Stores the returned JWT; the backend also sets the refresh token cookie. */
  async login(data: UserLoginRequest): Promise<UserLoginResponse> {
    const response = await apiClient.post<UserLoginResponse>('/auth/login', data, { auth: false });
    tokenStorage.set(response.token);
    return response;
  },

  register(data: UserRegistrationRequest): Promise<UserResponse> {
    return apiClient.post<UserResponse>('/auth/register', data, { auth: false });
  },

  /** Sends the reset email (async on the backend; one email per minute per account). */
  forgotPassword(data: ForgotPasswordRequest): Promise<void> {
    return apiClient.post<void>('/auth/forgot-password', data, { auth: false });
  },

  /** Sets the new password. The backend revokes all sessions, so the local token goes too. */
  async resetPassword(data: ResetPasswordRequest): Promise<void> {
    await apiClient.post<void>('/auth/reset-password', data, { auth: false });
    tokenStorage.clear();
  },

  test(): Promise<string> {
    return apiClient.get<string>('/auth/test', { auth: false });
  },

  /** Ends the session on this device. The local token is dropped even if the request fails. */
  async logout(): Promise<void> {
    try {
      await apiClient.post<void>('/auth/logout', undefined, { auth: false });
    } finally {
      tokenStorage.clear();
    }
  },

  /** Ends the sessions on all devices (needs the Bearer token). */
  async logoutAll(): Promise<void> {
    try {
      await apiClient.post<void>('/auth/logout-all');
    } finally {
      tokenStorage.clear();
    }
  },

  /** Forget the session locally, e.g. after a password change, so the user has to log in again. */
  clearSession(): void {
    tokenStorage.clear();
  },

  isAuthenticated(): boolean {
    return tokenStorage.get() !== null;
  },
};
