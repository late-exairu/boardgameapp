import type { components } from './schema';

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

// --- Backend DTOs: generated from the OpenAPI spec (`npm run api:types` → schema.d.ts) ---

type Schemas = components['schemas'];

/**
 * springdoc marks no response field as required, so every field is optional in schema.d.ts.
 * Fields the backend always sends (ids, titles, names) are made required here.
 */
type WithRequired<T, K extends keyof T> = T & { [P in K]-?: NonNullable<T[P]> };

export type UserLoginRequest = Schemas['UserLoginRequestDto'];
export type UserLoginResponse = WithRequired<Schemas['UserLoginResponseDto'], 'token'>;
export type UserRegistrationRequest = Schemas['UserRegistrationRequestDto'];
export type ForgotPasswordRequest = Schemas['ForgotPasswordRequestDto'];
export type ResetPasswordRequest = Schemas['ResetPasswordRequestDto'];
export type UserResponse = WithRequired<Schemas['UserResponseDto'], 'id' | 'email' | 'nickname'>;
export type UserProfile = WithRequired<Schemas['UserProfileResponseDto'], 'id' | 'email' | 'nickname'>;
/** PATCH /users/me — only the fields that are sent change. */
export type UserUpdateRequest = Schemas['UserUpdateRequestDto'];
export type ChangePasswordRequest = Schemas['ChangePasswordRequestDto'];
export type UserAvatarResponse = WithRequired<Schemas['UserAvatarResponseDto'], 'avatarUrl'>;
export type GameResponse = WithRequired<Schemas['GameResponseDto'], 'id' | 'title'>;
export type GameRequest = Schemas['GameRequestDto'];

/** Spring `Page<GameResponseDto>`. */
export type GamePage = WithRequired<
  Omit<Schemas['PageGameResponseDto'], 'content'>,
  'totalElements' | 'totalPages' | 'number' | 'size'
> & { content: GameResponse[] };

/** Spring Pageable query params: page is 0-based, sort is "field,asc|desc". */
export interface PageRequest {
  page?: number;
  size?: number;
  sort?: string;
}
