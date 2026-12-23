import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { paths } from '../../app/paths';
import { AuthActions, AuthScreen } from '../../components/auth/AuthScreen';
import { Button, ButtonLink } from '../../components/ui/Button';
import { StatusMessage } from '../../components/ui/StatusMessage';
import { requestPasswordReset } from '../../features/auth/passwordReset';
import { t } from '../../web/i18n';
import styles from './auth.module.css';
import type { CheckEmailState } from './ForgotPasswordPage';

/** 1.7 Check your email */
export function CheckEmailPage() {
  const email = (useLocation().state as CheckEmailState | null)?.email;

  // Opened directly (e.g. after a reload) — there is no email to show, start the flow again.
  if (!email) return <Navigate to={paths.forgotPassword} replace />;
  return <CheckEmail email={email} />;
}

function CheckEmail({ email }: CheckEmailState) {
  const [resending, setResending] = useState(false);

  async function handleResend() {
    setResending(true);
    try {
      await requestPasswordReset(email);
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthScreen
      variant="message"
      backTo={paths.forgotPassword}
      footer={
        <AuthActions>
          <ButtonLink to={paths.login}>{t('auth.checkEmail.backToLogIn')}</ButtonLink>
          <Button variant="secondary" onClick={handleResend} loading={resending}>
            {t('auth.checkEmail.resend')}
          </Button>
        </AuthActions>
      }
    >
      <StatusMessage icon="mail" title={t('auth.checkEmail.title')}>
        {t('auth.checkEmail.textBefore')}
        <span className={styles.strong}>{email}</span>
        {t('auth.checkEmail.textAfterEmail')}
        <br />
        {t('auth.checkEmail.textSecondLine')}
      </StatusMessage>
    </AuthScreen>
  );
}
