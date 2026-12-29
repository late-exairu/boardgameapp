import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { paths } from '../../app/paths';
import { AuthScreen } from '../../components/auth/AuthScreen';
import { ButtonLink } from '../../components/ui/Button';
import { StatusMessage } from '../../components/ui/StatusMessage';
import { useAuth } from '../../features/auth/authContext';
import { t } from '../../web/i18n';

/** Navigation state: the backend ended every session, so this page forgets the local one. */
export interface PasswordUpdatedState {
  endSession: true;
}

/** 1.9 Password updated (after a reset link or a change in the profile) */
export function PasswordUpdatedPage() {
  const { clearSession } = useAuth();
  const endSession = (useLocation().state as PasswordUpdatedState | null)?.endSession === true;

  // Done here, after leaving the protected page: clearing it there would make RequireAuth redirect
  // to /welcome before this route renders (route changes run as a lower-priority transition).
  useEffect(() => {
    if (endSession) clearSession();
  }, [endSession, clearSession]);

  return (
    <AuthScreen variant="message" footer={<ButtonLink to={paths.login}>{t('auth.passwordUpdated.logIn')}</ButtonLink>}>
      <StatusMessage icon="success" title={t('auth.passwordUpdated.title')}>
        {t('auth.passwordUpdated.text')}
      </StatusMessage>
    </AuthScreen>
  );
}
