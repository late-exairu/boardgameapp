import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../api/client';
import {
  avatarSrc,
  fullName,
  initial,
  mapChangePasswordError,
  mapProfileUpdateError,
  memberSince,
  validateAvatarFile,
  validateName,
} from './profile';

const apiError = (status: number, errors: unknown) =>
  new ApiError({ message: 'x', status, url: '/users/me', data: { timestamp: 'now', errors } });

describe('profile display helpers', () => {
  it('fullName joins the parts that are set', () => {
    expect(fullName({ nickname: 'alex_92', firstName: 'Alex', lastName: 'Morgan' })).toBe('Alex Morgan');
    expect(fullName({ nickname: 'alex_92', firstName: ' ', lastName: 'Morgan' })).toBe('Morgan');
    expect(fullName({ nickname: 'alex_92' })).toBeNull();
  });

  it('initial prefers the first name, then the nickname', () => {
    expect(initial({ nickname: 'zed_99', firstName: 'alex' })).toBe('A');
    expect(initial({ nickname: 'zed_99', firstName: '' })).toBe('Z');
  });

  it('memberSince formats month + year and ignores bad dates', () => {
    expect(memberSince('2026-12-05T10:00:00')).toBe('Dec 2026');
    expect(memberSince(undefined)).toBeNull();
    expect(memberSince('not a date')).toBeNull();
  });
});

describe('avatarSrc', () => {
  beforeEach(() => vi.stubEnv('VITE_API_URL', '/api'));
  afterEach(() => vi.unstubAllEnvs());

  it('goes through the API base URL and adds a version, so a new upload is not cached', () => {
    expect(avatarSrc('/users/alex_92/avatar', 1700)).toBe('/api/users/alex_92/avatar?v=1700');
    expect(avatarSrc(undefined, 1)).toBeNull();
  });
});

describe('validateAvatarFile', () => {
  it('accepts JPG and PNG up to 10 MB', () => {
    expect(validateAvatarFile({ type: 'image/jpeg', size: 1024 })).toBeUndefined();
    expect(validateAvatarFile({ type: 'image/png', size: 10 * 1024 * 1024 })).toBeUndefined();
  });

  it('rejects other types, too big and empty files', () => {
    expect(validateAvatarFile({ type: 'image/gif', size: 10 })).toBe('profile.errors.avatarType');
    expect(validateAvatarFile({ type: 'image/png', size: 10 * 1024 * 1024 + 1 })).toBe('profile.errors.avatarSize');
    expect(validateAvatarFile({ type: 'image/png', size: 0 })).toBe('profile.errors.avatarInvalid');
  });
});

describe('validateName', () => {
  it('allows empty names and up to 50 characters', () => {
    expect(validateName('')).toBeUndefined();
    expect(validateName('x'.repeat(50))).toBeUndefined();
    expect(validateName('x'.repeat(51))).toBe('profile.errors.nameTooLong');
  });
});

describe('mapProfileUpdateError', () => {
  it('maps a taken nickname and validation errors to fields', () => {
    expect(mapProfileUpdateError(apiError(409, 'This nickname is already taken'))).toEqual({
      nickname: 'auth.errors.nicknameTaken',
    });
    expect(
      mapProfileUpdateError(apiError(400, ['nickname size must be between 6 and 30', 'lastName size must be between 0 and 50'])),
    ).toEqual({ nickname: 'auth.errors.nicknameLength', lastName: 'profile.errors.nameTooLong' });
  });

  it('returns null for anything else', () => {
    expect(mapProfileUpdateError(apiError(500, 'Internal server error'))).toBeNull();
    expect(mapProfileUpdateError(new TypeError('Failed to fetch'))).toBeNull();
  });
});

describe('mapChangePasswordError', () => {
  it('maps the backend messages to the right field (design 5.4)', () => {
    expect(mapChangePasswordError(apiError(400, 'Current password is incorrect'))).toEqual({
      currentPassword: 'profile.errors.currentPasswordWrong',
    });
    expect(mapChangePasswordError(apiError(400, 'New password must be different from the current password'))).toEqual({
      newPassword: 'auth.errors.passwordSameAsCurrent',
    });
    expect(mapChangePasswordError(apiError(500, 'x'))).toBeNull();
  });
});
