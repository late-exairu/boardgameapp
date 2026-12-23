import { ApiError, getErrorList } from '../../api/client';
import type { TranslationKey } from '../../web/i18n';
import type { FieldErrors, SignUpValues } from './validation';

export type SignUpServerResult =
  | { kind: 'fields'; errors: FieldErrors<keyof SignUpValues> }
  | { kind: 'generic' };

/**
 * Maps POST /auth/register errors to form fields.
 * 409: "User with this email/nickname already exists"; 400: ["nickname size must be ...", ...].
 */
export function mapSignUpError(error: unknown): SignUpServerResult {
  if (!(error instanceof ApiError) || (error.status !== 409 && error.status !== 400)) return { kind: 'generic' };

  const errors: FieldErrors<keyof SignUpValues> = {};
  for (const message of getErrorList(error.data)) {
    const text = message.toLowerCase();
    if (text.includes('nickname')) errors.nickname = error.status === 409 ? 'auth.errors.nicknameTaken' : nicknameRule(text);
    else if (text.includes('email')) errors.email = error.status === 409 ? 'auth.errors.emailTaken' : 'auth.errors.emailInvalid';
    else if (text.includes('password')) errors.password = 'auth.errors.passwordTooShort';
  }

  return Object.keys(errors).length ? { kind: 'fields', errors } : { kind: 'generic' };
}

function nicknameRule(text: string): TranslationKey {
  return text.includes('size') ? 'auth.errors.nicknameLength' : 'auth.errors.nicknameFormat';
}

/** POST /auth/login answers 401 for a wrong email/password pair. */
export function isInvalidCredentials(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}
