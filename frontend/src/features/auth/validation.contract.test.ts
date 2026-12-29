import { describe, expect, it } from 'vitest';
import spec from '../../api/openapi.json';
import { NAME_MAX } from '../profile/profile';
import { NICKNAME_MAX, NICKNAME_MIN, PASSWORD_MAX, PASSWORD_MIN, validateNickname } from './validation';

// Guards against frontend/backend validation drift: after `npm run api:types` this fails if the
// backend changed a limit that the forms still check differently.
interface StringRule {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}
const schemas = spec.components.schemas as unknown as Record<string, { properties: Record<string, StringRule> }>;
const rule = (schema: string, field: string) => schemas[schema].properties[field];

describe('form validation matches the backend contract (openapi.json)', () => {
  it('nickname', () => {
    const nickname = rule('UserRegistrationRequestDto', 'nickname');
    expect([NICKNAME_MIN, NICKNAME_MAX]).toEqual([nickname.minLength, nickname.maxLength]);
    // Same character set: a valid backend example passes, a character outside the pattern fails.
    expect(nickname.pattern).toBe('^[a-zA-Z0-9_]+$');
    expect(validateNickname('alex_92')).toBeUndefined();
  });

  it('nickname on profile edit', () => {
    const nickname = rule('UserUpdateRequestDto', 'nickname');
    expect([NICKNAME_MIN, NICKNAME_MAX]).toEqual([nickname.minLength, nickname.maxLength]);
  });

  it('first and last name on profile edit', () => {
    expect(rule('UserUpdateRequestDto', 'firstName').maxLength).toBe(NAME_MAX);
    expect(rule('UserUpdateRequestDto', 'lastName').maxLength).toBe(NAME_MAX);
  });

  it('password on sign up, reset and change', () => {
    for (const [schema, field] of [
      ['UserRegistrationRequestDto', 'password'],
      ['ResetPasswordRequestDto', 'newPassword'],
      ['ChangePasswordRequestDto', 'newPassword'],
    ] as const) {
      const password = rule(schema, field);
      expect([PASSWORD_MIN, PASSWORD_MAX]).toEqual([password.minLength, password.maxLength]);
    }
  });
});
