import { ApiError, getErrorList, resolveApiUrl } from '../../api/client';
import type { UserProfile } from '../../api/types';
import type { TranslationKey } from '../../web/i18n';

type ProfileLike = Pick<UserProfile, 'nickname' | 'firstName' | 'lastName'>;

/** "Alex Morgan", or null when neither name is set. */
export function fullName({ firstName, lastName }: ProfileLike): string | null {
  const name = [firstName, lastName].map((part) => part?.trim()).filter(Boolean).join(' ');
  return name || null;
}

/** Single letter for the avatar placeholder: first name if set, otherwise the nickname. */
export function initial(user: ProfileLike): string {
  const source = user.firstName?.trim() || user.nickname;
  return source.charAt(0).toLocaleUpperCase();
}

/** "Dec 2026" for "Member since …"; null if the date is missing or invalid. */
export function memberSince(createdAt: string | undefined, locale = 'en'): string | null {
  if (!createdAt) return null;
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(date);
}

/**
 * The avatar URL is always /users/{nickname}/avatar, so a new upload keeps the same URL.
 * `version` (when the profile was last loaded) makes the browser fetch the new image.
 */
export function avatarSrc(avatarUrl: string | undefined, version: number): string | null {
  if (!avatarUrl) return null;
  return `${resolveApiUrl(avatarUrl)}${avatarUrl.includes('?') ? '&' : '?'}v=${version}`;
}

// --- Avatar file (backend: JPG/PNG, multipart limit 10 MB) ---

export const AVATAR_TYPES = ['image/jpeg', 'image/png'] as const;
export const AVATAR_MAX_BYTES = 10 * 1024 * 1024;

export function validateAvatarFile(file: Pick<File, 'type' | 'size'>): TranslationKey | undefined {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) return 'profile.errors.avatarType';
  if (file.size > AVATAR_MAX_BYTES) return 'profile.errors.avatarSize';
  if (file.size === 0) return 'profile.errors.avatarInvalid';
  return undefined;
}

// --- Profile form ---

export const NAME_MAX = 50; // backend: @Size(max = 50) on firstName / lastName

export function validateName(value: string): TranslationKey | undefined {
  return value.trim().length > NAME_MAX ? 'profile.errors.nameTooLong' : undefined;
}

export type ProfileField = 'nickname' | 'firstName' | 'lastName';

/** PATCH /users/me: 409 "This nickname is already taken", 400 ["nickname size must be …", …]. */
export function mapProfileUpdateError(error: unknown): Partial<Record<ProfileField, TranslationKey>> | null {
  if (!(error instanceof ApiError)) return null;
  if (error.status === 409) return { nickname: 'auth.errors.nicknameTaken' };
  if (error.status !== 400) return null;

  const errors: Partial<Record<ProfileField, TranslationKey>> = {};
  for (const message of getErrorList(error.data)) {
    const text = message.toLowerCase();
    if (text.startsWith('nickname')) {
      errors.nickname = text.includes('size') ? 'auth.errors.nicknameLength' : 'auth.errors.nicknameFormat';
    } else if (text.startsWith('firstname')) errors.firstName = 'profile.errors.nameTooLong';
    else if (text.startsWith('lastname')) errors.lastName = 'profile.errors.nameTooLong';
  }
  return Object.keys(errors).length ? errors : null;
}

// --- Change password ---

export type PasswordField = 'currentPassword' | 'newPassword';

/** PATCH /users/me/password answers 400 with a message only (no error codes), so we match the text. */
export function mapChangePasswordError(error: unknown): Partial<Record<PasswordField, TranslationKey>> | null {
  if (!(error instanceof ApiError) || error.status !== 400) return null;
  const text = getErrorList(error.data).join(' ').toLowerCase();
  if (text.includes('current password is incorrect')) return { currentPassword: 'profile.errors.currentPasswordWrong' };
  if (text.includes('different')) return { newPassword: 'auth.errors.passwordSameAsCurrent' };
  if (text.includes('newpassword')) return { newPassword: 'auth.errors.passwordTooShort' };
  if (text.includes('currentpassword')) return { currentPassword: 'auth.errors.passwordRequired' };
  return null;
}
