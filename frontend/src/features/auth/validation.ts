import type { TranslationKey } from '../../web/i18n';

export type FieldErrors<Field extends string> = Partial<Record<Field, TranslationKey>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NICKNAME_PATTERN = /^[A-Za-z0-9_]+$/;

// Limits must equal the backend's (@Size on the DTOs). validation.contract.test.ts checks them
// against src/api/openapi.json, so `npm run api:types` + `npm test` catch any drift.
export const NICKNAME_MIN = 6;
export const NICKNAME_MAX = 30;
export const PASSWORD_MIN = 6;
export const PASSWORD_MAX = 30;

export function validateNickname(value: string): TranslationKey | undefined {
  const nickname = value.trim();
  if (!nickname) return 'auth.errors.nicknameRequired';
  if (!NICKNAME_PATTERN.test(nickname)) return 'auth.errors.nicknameFormat';
  if (nickname.length < NICKNAME_MIN || nickname.length > NICKNAME_MAX) return 'auth.errors.nicknameLength';
  return undefined;
}

export function validateEmail(value: string): TranslationKey | undefined {
  const email = value.trim();
  if (!email) return 'auth.errors.emailRequired';
  if (!EMAIL_PATTERN.test(email)) return 'auth.errors.emailInvalid';
  return undefined;
}

export function validateNewPassword(value: string): TranslationKey | undefined {
  if (value.length < PASSWORD_MIN) return 'auth.errors.passwordTooShort';
  if (value.length > PASSWORD_MAX) return 'auth.errors.passwordTooLong';
  return undefined;
}

export function validateCurrentPassword(value: string): TranslationKey | undefined {
  return value ? undefined : 'auth.errors.passwordRequired';
}

export interface SignUpValues {
  nickname: string;
  email: string;
  password: string;
}

export function validateSignUp(values: SignUpValues): FieldErrors<keyof SignUpValues> {
  return collectErrors({
    nickname: validateNickname(values.nickname),
    email: validateEmail(values.email),
    password: validateNewPassword(values.password),
  });
}

export interface LogInValues {
  email: string;
  password: string;
}

export function validateLogIn(values: LogInValues): FieldErrors<keyof LogInValues> {
  return collectErrors({
    email: validateEmail(values.email),
    password: validateCurrentPassword(values.password),
  });
}

/** Keeps only the fields that have an error: `collectErrors({ a: undefined, b: 'x' })` → `{ b: 'x' }`. */
export function collectErrors<Field extends string>(errors: Record<Field, TranslationKey | undefined>): FieldErrors<Field> {
  return Object.fromEntries(Object.entries(errors).filter(([, error]) => error)) as FieldErrors<Field>;
}

export function withoutField<Field extends string>(errors: FieldErrors<Field>, field: Field): FieldErrors<Field> {
  const next = { ...errors };
  delete next[field];
  return next;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}
