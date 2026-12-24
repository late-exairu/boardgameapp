import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { authApi } from '../../api/auth';
import { paths } from '../../app/paths';
import { AuthActions, AuthScreen } from '../../components/auth/AuthScreen';
import { Banner } from '../../components/ui/Banner';
import { Button, ButtonLink } from '../../components/ui/Button';
import { StatusMessage } from '../../components/ui/StatusMessage';
import { TextField } from '../../components/ui/TextField';
import { resetPassword } from '../../features/auth/passwordReset';
import { validateNewPassword } from '../../features/auth/validation';
import { t, type TranslationKey } from '../../web/i18n';
import styles from './auth.module.css';

/**
 * Opened from the reset email: /reset-password?token=…&email=…
 * 1.8 Set a new password, or 1.10 Link expired when there is no token.
 */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  // TODO: also show this when the backend reports an expired/used token, once the endpoint exists.
  if (!token) return <LinkExpired />;
  return <SetNewPasswordForm token={token} email={email} />;
}

function SetNewPasswordForm({ token, email }: { token: string; email: string | null }) {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<TranslationKey>();
  const [genericError, setGenericError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGenericError(false);

    const validationError = validateNewPassword(password);
    setError(validationError);
    if (validationError) return;

    setSubmitting(true);
    try {
      await resetPassword(token, password);
      // After a password change the user must log in again (backend contract).
      authApi.clearSession();
      navigate(paths.resetPasswordDone, { replace: true });
    } catch {
      setGenericError(true);
      setSubmitting(false);
    }
  }

  return (
    <AuthScreen backTo={paths.login}>
      <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
        <div className={styles.header}>
          <h1 className="t-h1">{t('auth.setPassword.title')}</h1>
          {email && (
            <p>
              <span className="t-body muted">{t('auth.setPassword.forPrefix')}</span>
              <span className="t-body-l-strong">{email}</span>
            </p>
          )}
        </div>
        {genericError && <Banner title={t('common.genericError.title')} text={t('common.genericError.text')} />}
        <TextField
          label={t('auth.fields.newPassword')}
          placeholder={t('auth.fields.createPasswordPlaceholder')}
          hint={t('auth.fields.passwordHint')}
          error={error && t(error)}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError(undefined);
          }}
          type="password"
          autoComplete="new-password"
        />
        <Button type="submit" loading={submitting}>
          {t('auth.setPassword.submit')}
        </Button>
      </form>
    </AuthScreen>
  );
}

/** 1.10 Link expired */
function LinkExpired() {
  return (
    <AuthScreen
      variant="message"
      footer={
        <AuthActions>
          <ButtonLink to={paths.forgotPassword}>{t('auth.linkExpired.sendNewLink')}</ButtonLink>
          <ButtonLink to={paths.login} variant="secondary">
            {t('auth.linkExpired.backToLogIn')}
          </ButtonLink>
        </AuthActions>
      }
    >
      <StatusMessage icon="time" title={t('auth.linkExpired.title')}>
        {t('auth.linkExpired.text')}
      </StatusMessage>
    </AuthScreen>
  );
}
