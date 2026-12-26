import { describe, expect, it } from 'vitest';
import { parseResetToken } from './resetLink';

describe('parseResetToken', () => {
  it('reads the token from the URL fragment the email links to', () => {
    expect(parseResetToken('#token=abc123_-XYZ')).toBe('abc123_-XYZ');
    expect(parseResetToken('token=abc')).toBe('abc');
  });

  it('returns null when there is no usable token', () => {
    expect(parseResetToken('')).toBeNull();
    expect(parseResetToken('#')).toBeNull();
    expect(parseResetToken('#token=')).toBeNull();
    expect(parseResetToken('#other=1')).toBeNull();
    expect(parseResetToken(`#token=${'x'.repeat(129)}`)).toBeNull();
  });
});
