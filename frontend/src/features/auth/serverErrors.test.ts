import { describe, expect, it } from 'vitest';
import { ApiError } from '../../api/client';
import { isInvalidCredentials, mapSignUpError } from './serverErrors';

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

describe('isInvalidCredentials', () => {
  it('is true only for 401', () => {
    expect(isInvalidCredentials(apiError(401, 'Invalid email or password'))).toBe(true);
    expect(isInvalidCredentials(apiError(500, 'x'))).toBe(false);
  });
});
