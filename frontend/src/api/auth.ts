import { apiClient, tokenStorage } from './client';
import type {
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest,
  UserResponse,
} from './types';

export const authApi = {
  /** Also stores the returned JWT, so subsequent requests are authenticated. */
  async login(data: UserLoginRequest): Promise<UserLoginResponse> {
    const response = await apiClient.post<UserLoginResponse>('/auth/login', data, { auth: false });
    tokenStorage.set(response.token);
    return response;
  },

  register(data: UserRegistrationRequest): Promise<UserResponse> {
    return apiClient.post<UserResponse>('/auth/register', data, { auth: false });
  },

  test(): Promise<string> {
    return apiClient.get<string>('/auth/test', { auth: false });
  },

  // Backend uses stateless JWT and has no logout endpoint — only the local token is dropped.
  logout(): void {
    tokenStorage.clear();
  },

  isAuthenticated(): boolean {
    return tokenStorage.get() !== null;
  },
};
