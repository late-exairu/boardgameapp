import { describe, expect, it } from 'vitest';
import {
  validateCurrentPassword,
  validateEmail,
  validateLogIn,
  validateNewPassword,
  validateNickname,
  validateSignUp,
  withoutField,
} from './validation';

describe('validateNickname', () => {
  it('accepts 6–30 letters, digits and underscores', () => {
    expect(validateNickname('alex_92')).toBeUndefined();
    expect(validateNickname('a'.repeat(30))).toBeUndefined();
  });

  it('rejects empty, wrong characters and wrong length', () => {
    expect(validateNickname('  ')).toBe('auth.errors.nicknameRequired');
    expect(validateNickname('alex-92')).toBe('auth.errors.nicknameFormat');
    expect(validateNickname('alex')).toBe('auth.errors.nicknameLength');
    expect(validateNickname('a'.repeat(31))).toBe('auth.errors.nicknameLength');
  });
});

describe('validateEmail', () => {
  it('accepts a normal address and trims spaces', () => {
    expect(validateEmail(' alex@mail.com ')).toBeUndefined();
  });

  it('rejects empty and incomplete addresses (design case "alex@mail")', () => {
    expect(validateEmail('')).toBe('auth.errors.emailRequired');
    expect(validateEmail('alex@mail')).toBe('auth.errors.emailInvalid');
  });
});

describe('passwords', () => {
  it('new password: 6–30 characters, as on the backend', () => {
    expect(validateNewPassword('12345')).toBe('auth.errors.passwordTooShort');
    expect(validateNewPassword('123456')).toBeUndefined();
    expect(validateNewPassword('x'.repeat(31))).toBe('auth.errors.passwordTooLong');
  });

  it('current password: only required', () => {
    expect(validateCurrentPassword('')).toBe('auth.errors.passwordRequired');
    expect(validateCurrentPassword('1')).toBeUndefined();
  });
});

describe('form validators', () => {
  it('returns only the fields that have errors', () => {
    expect(validateSignUp({ nickname: 'alex_92', email: 'alex@mail', password: '12345678' })).toEqual({
      email: 'auth.errors.emailInvalid',
    });
    expect(validateLogIn({ email: 'alex@mail.com', password: 'secret' })).toEqual({});
  });

  it('withoutField drops one error without mutating the original', () => {
    const errors = { email: 'auth.errors.emailInvalid', password: 'auth.errors.passwordRequired' } as const;
    expect(withoutField(errors, 'email')).toEqual({ password: 'auth.errors.passwordRequired' });
    expect(errors).toHaveProperty('email');
  });
});
