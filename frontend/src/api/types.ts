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

// Mirrors backend auth/dto and user/dto — keep in sync.

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface UserLoginResponse {
  token: string;
}

/** Backend rules: nickname 6–30 chars of [a-zA-Z0-9_], password 6–30 chars. */
export interface UserRegistrationRequest {
  email: string;
  nickname: string;
  password: string;
}

/** POST /auth/forgot-password — always 202, also for unknown emails (no account enumeration). */
export interface ForgotPasswordRequest {
  email: string;
}

/** POST /auth/reset-password — token comes from the email link; password 6–30 chars. */
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface UserResponse {
  id: number;
  email: string;
  nickname: string;
}
