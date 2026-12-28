import { describe, expect, it } from 'vitest';
import { ApiError } from '../../api/client';
import {
  isInvalidCredentials,
  mapForgotPasswordError,
  mapResetPasswordError,
  mapSignUpError,
} from './serverErrors';

function apiError(status: number, errors: unknown) {
  return new ApiError({ message: 'x', status, url: '/auth/register', data: { timestamp: 'now', errors } });
}

describe('mapSignUpError', () => {
  it('maps 409 conflicts to the matching field', () => {
    expect(mapSignUpError(apiError(409, 'User with this nickname already exists'))).toEqual({
      kind: 'fields',
      errors: { nickname: 'auth.errors.nicknameTaken' },
    });
    expect(mapSignUpError(apiError(409, 'User with this email already exists'))).toEqual({
      kind: 'fields',
      errors: { email: 'auth.errors.emailTaken' },
    });
  });

  it('maps 400 validation messages', () => {
    expect(mapSignUpError(apiError(400, ['nickname size must be between 6 and 30', 'email must be a well-formed email address']))).toEqual({
      kind: 'fields',
      errors: { nickname: 'auth.errors.nicknameLength', email: 'auth.errors.emailInvalid' },
    });
  });

  it('falls back to a generic error', () => {
    expect(mapSignUpError(apiError(500, 'Internal server error'))).toEqual({ kind: 'generic' });
    expect(mapSignUpError(new TypeError('Failed to fetch'))).toEqual({ kind: 'generic' });
  });
});

describe('mapResetPasswordError', () => {
  it('treats an invalid, expired or malformed token as an expired link (screen 1.10)', () => {
    expect(mapResetPasswordError(apiError(400, 'Invalid or expired reset link'))).toEqual({ kind: 'expired' });
    expect(mapResetPasswordError(apiError(400, ['token must not be blank']))).toEqual({ kind: 'expired' });
  });

  it('shows password problems under the field', () => {
    expect(mapResetPasswordError(apiError(400, 'New password must differ from the current password'))).toEqual({
      kind: 'field',
      error: 'auth.errors.passwordSameAsCurrent',
    });
    expect(mapResetPasswordError(apiError(400, ['newPassword size must be between 6 and 30']))).toEqual({
      kind: 'field',
      error: 'auth.errors.passwordTooShort',
    });
  });

  it('falls back to a generic error', () => {
    expect(mapResetPasswordError(apiError(500, 'Internal server error'))).toEqual({ kind: 'generic' });
    expect(mapResetPasswordError(new TypeError('Failed to fetch'))).toEqual({ kind: 'generic' });
  });
});

describe('mapForgotPasswordError', () => {
  it('maps validation errors to the email field, everything else to generic', () => {
    expect(mapForgotPasswordError(apiError(400, ['email must be a well-formed email address']))).toBe(
      'auth.errors.emailInvalid',
    );
    expect(mapForgotPasswordError(apiError(500, 'x'))).toBeUndefined();
  });
});

describe('isInvalidCredentials', () => {
  it('is true only for 401', () => {
    expect(isInvalidCredentials(apiError(401, 'Invalid email or password'))).toBe(true);
    expect(isInvalidCredentials(apiError(500, 'x'))).toBe(false);
  });
});
