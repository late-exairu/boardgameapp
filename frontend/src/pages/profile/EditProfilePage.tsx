import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import type { UserProfile } from '../../api/types';
import { paths } from '../../app/paths';
import { AuthScreen } from '../../components/auth/AuthScreen';
import { Avatar } from '../../components/ui/Avatar';
import { Banner } from '../../components/ui/Banner';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/TextField';
import { focusFirstInvalid } from '../../features/auth/focusFirstInvalid';
import { collectErrors, hasErrors, validateNickname, withoutField } from '../../features/auth/validation';
import {
  AVATAR_TYPES,
  avatarSrc,
  initial,
  mapProfileUpdateError,
  validateAvatarFile,
  validateName,
  type ProfileField,
} from '../../features/profile/profile';
import { useMe, useUpdateProfile, useUploadAvatar } from '../../features/profile/queries';
import { t, type TranslationKey } from '../../web/i18n';
import styles from './profile.module.css';

const FORM_ID = 'edit-profile-form';

/** 5.2 Edit profile, with the avatar upload. */
export function EditProfilePage() {
  const me = useMe();

  if (!me.data) {
    return (
      <AuthScreen variant="page" backTo={paths.profile}>
        {me.isError ? (
          <Banner title={t('profile.loadError')} text={t('common.genericError.text')} />
        ) : (
          <p className={`${styles.centered} t-body muted`} role="status">
            {t('collection.loading')}
          </p>
        )}
      </AuthScreen>
    );
  }
  return <EditProfileForm user={me.data} version={me.dataUpdatedAt} />;
}

type Values = Record<ProfileField, string>;

function EditProfileForm({ user, version }: { user: UserProfile; version: number }) {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();

  const [values, setValues] = useState<Values>({
    nickname: user.nickname,
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<ProfileField, TranslationKey>>>({});
  const [avatarError, setAvatarError] = useState<TranslationKey>();
  const [genericError, setGenericError] = useState(false);

  const field = (name: ProfileField) => ({
    value: values[name],
    error: errors[name] && t(errors[name]),
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setErrors((current) => withoutField(current, name));
    },
  });

  // The photo is uploaded right away (its own endpoint), independent of "Save changes".
  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // picking the same file again must fire change
    if (!file) return;

    const error = validateAvatarFile(file);
    setAvatarError(error);
    if (error) return;
    uploadAvatar.mutate(file, { onError: () => setAvatarError('profile.errors.avatarUpload') });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGenericError(false);

    const validationErrors = collectErrors<ProfileField>({
      nickname: validateNickname(values.nickname),
      firstName: validateName(values.firstName),
      lastName: validateName(values.lastName),
    });
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      focusFirstInvalid(formRef.current);
      return;
    }

    try {
      await updateProfile.mutateAsync({
        nickname: values.nickname.trim(),
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
      });
      navigate(paths.profile);
    } catch (error) {
      const fieldErrors = mapProfileUpdateError(error);
      if (fieldErrors) {
        setErrors(fieldErrors);
        focusFirstInvalid(formRef.current);
      } else {
        setGenericError(true);
      }
    }
  }

  return (
    <AuthScreen
      variant="page"
      backTo={paths.profile}
      footer={
        <Button type="submit" form={FORM_ID} loading={updateProfile.isPending}>
          {t('profile.edit.submit')}
        </Button>
      }
    >
      <form id={FORM_ID} ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.header}>
          <h1 className="t-h1">{t('profile.edit.title')}</h1>
          <p className="t-body muted">{t('profile.edit.subtitle')}</p>
        </div>

        {genericError && <Banner title={t('common.genericError.title')} text={t('common.genericError.text')} />}

        <div className={styles.avatarUpload}>
          <Avatar
            initial={initial(user)}
            src={avatarSrc(user.avatarUrl, version)}
            alt={t('profile.avatarAlt')}
            size={72}
            busy={uploadAvatar.isPending}
          />
          <div className={styles.avatarActions}>
            <button
              type="button"
              className={`${styles.linkButton} t-link`}
              onClick={() => fileRef.current?.click()}
              disabled={uploadAvatar.isPending}
            >
              {uploadAvatar.isPending ? t('profile.edit.uploading') : t('profile.edit.changePhoto')}
            </button>
            <p className={`t-helper ${avatarError ? styles.error : 'muted'}`} role={avatarError ? 'alert' : undefined}>
              {avatarError ? t(avatarError) : t('profile.edit.photoHint')}
            </p>
            <input
              ref={fileRef}
              type="file"
              accept={AVATAR_TYPES.join(',')}
              onChange={handleFile}
              hidden
            />
          </div>
        </div>

        <TextField
          label={t('auth.fields.nickname')}
          hint={t('auth.fields.nicknameHint')}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          {...field('nickname')}
        />
        <TextField label={t('profile.edit.firstName')} autoComplete="given-name" {...field('firstName')} />
        <TextField label={t('profile.edit.lastName')} autoComplete="family-name" {...field('lastName')} />
      </form>
    </AuthScreen>
  );
}
