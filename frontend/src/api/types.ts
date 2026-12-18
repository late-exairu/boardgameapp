export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** `null` / `undefined` values are skipped. */
export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions extends Omit<RequestInit, 'method' | 'body'> {
  query?: QueryParams;
  /** Plain objects/arrays are sent as JSON; string, FormData, Blob etc. are sent as is. */
  body?: unknown;
  /** Attach the stored JWT as `Authorization: Bearer`. Default: true. */
  auth?: boolean;
}

export type RequestOptionsWithoutBody = Omit<RequestOptions, 'body'>;

// Mirrors backend/src/main/java/boardgameapp/dto/user — keep in sync.

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface UserLoginResponse {
  token: string;
}

export interface UserRegistrationRequest {
  email: string;
  nickname: string;
  password: string;
  confirmPassword: string;
}

export interface UserResponse {
  id: number;
  email: string;
  nickname: string;
}
