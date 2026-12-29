import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '../../app/paths';
import { AuthScreen } from '../../components/auth/AuthScreen';
import { Banner } from '../../components/ui/Banner';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/TextField';
import { TextLink } from '../../components/ui/TextLink';
import { focusFirstInvalid } from '../../features/auth/focusFirstInvalid';
import {
  collectErrors,
  hasErrors,
  validateCurrentPassword,
  validateNewPassword,
  withoutField,
} from '../../features/auth/validation';
import { mapChangePasswordError, type PasswordField } from '../../features/profile/profile';
import { useChangePassword } from '../../features/profile/queries';
import { t, type TranslationKey } from '../../web/i18n';
import type { PasswordUpdatedState } from '../auth/PasswordUpdatedPage';
import styles from './profile.module.css';

const FORM_ID = 'change-password-form';

/** 5.3 Change password, 5.4 Change password — wrong current password */
export function ChangePasswordPage() {
  const navigate = useNavigate();
  const changePassword = useChangePassword();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Record<PasswordField, string>>({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState<Partial<Record<PasswordField, TranslationKey>>>({});
  const [genericError, setGenericError] = useState(false);

  const field = (name: PasswordField) => ({
    value: values[name],
    error: errors[name] && t(errors[name]),
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setErrors((current) => withoutField(current, name));
    },
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGenericError(false);

    const validationErrors = collectErrors<PasswordField>({
      currentPassword: validateCurrentPassword(values.currentPassword),
      newPassword: validateNewPassword(values.newPassword),
    });
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      focusFirstInvalid(formRef.current);
      return;
    }

    try {
      await changePassword.mutateAsync(values);
      // The backend ended every session; "Password updated" forgets this one and offers Log in.
      navigate(paths.resetPasswordDone, { replace: true, state: { endSession: true } satisfies PasswordUpdatedState });
    } catch (error) {
      const fieldErrors = mapChangePasswordError(error);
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
        <Button type="submit" form={FORM_ID} loading={changePassword.isPending}>
          {t('profile.password.submit')}
        </Button>
      }
    >
      <form id={FORM_ID} ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
        <h1 className="t-h1">{t('profile.password.title')}</h1>
        {genericError && <Banner title={t('common.genericError.title')} text={t('common.genericError.text')} />}
        <div className={styles.passwordGroup}>
          <TextField
            label={t('profile.password.current')}
            type="password"
            autoComplete="current-password"
            {...field('currentPassword')}
          />
          <TextLink to={paths.forgotPassword}>{t('profile.password.forgot')}</TextLink>
        </div>
        <TextField
          label={t('profile.password.new')}
          hint={t('auth.fields.passwordHint')}
          type="password"
          autoComplete="new-password"
          {...field('newPassword')}
        />
      </form>
    </AuthScreen>
  );
}
