import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { authApi } from '../../api/auth';
import { paths } from '../../app/paths';
import { AuthActions, AuthScreen } from '../../components/auth/AuthScreen';
import { Banner } from '../../components/ui/Banner';
import { Button, ButtonLink } from '../../components/ui/Button';
import { StatusMessage } from '../../components/ui/StatusMessage';
import { TextField } from '../../components/ui/TextField';
import { parseResetToken } from '../../features/auth/resetLink';
import { mapResetPasswordError } from '../../features/auth/serverErrors';
import { validateNewPassword } from '../../features/auth/validation';
import { t, type TranslationKey } from '../../web/i18n';
import styles from './auth.module.css';
import type { PasswordUpdatedState } from './PasswordUpdatedPage';

/**
 * Opened from the reset email: /reset-password#token=…
 * 1.8 Set a new password, or 1.10 Link expired (no token, or the backend rejects it).
 */
export function ResetPasswordPage() {
  const token = parseResetToken(useLocation().hash);
  if (!token) return <LinkExpired />;
  // A new link opened in the same tab only changes the #fragment: `key` resets the page state.
  return <ResetWithToken key={token} token={token} />;
}

function ResetWithToken({ token }: { token: string }) {
  const [expired, setExpired] = useState(false);
  if (expired) return <LinkExpired />;
  return <SetNewPasswordForm token={token} onExpired={() => setExpired(true)} />;
}

interface SetNewPasswordFormProps {
  token: string;
  onExpired: () => void;
}

function SetNewPasswordForm({ token, onExpired }: SetNewPasswordFormProps) {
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
      await authApi.resetPassword({ token, newPassword: password });
      // The backend ended every session; "Password updated" forgets this tab's one too.
      navigate(paths.resetPasswordDone, { replace: true, state: { endSession: true } satisfies PasswordUpdatedState });
    } catch (submitError) {
      setSubmitting(false);
      const result = mapResetPasswordError(submitError);
      if (result.kind === 'expired') onExpired();
      else if (result.kind === 'field') setError(result.error);
      else setGenericError(true);
    }
  }

  return (
    <AuthScreen backTo={paths.login}>
      <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
        <div className={styles.header}>
          <h1 className="t-h1">{t('auth.setPassword.title')}</h1>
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
