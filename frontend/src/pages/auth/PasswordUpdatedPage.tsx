import { paths } from '../../app/paths';
import { AuthScreen } from '../../components/auth/AuthScreen';
import { ButtonLink } from '../../components/ui/Button';
import { StatusMessage } from '../../components/ui/StatusMessage';
import { t } from '../../web/i18n';

/** 1.9 Password updated */
export function PasswordUpdatedPage() {
  return (
    <AuthScreen variant="message" footer={<ButtonLink to={paths.login}>{t('auth.passwordUpdated.logIn')}</ButtonLink>}>
      <StatusMessage icon="success" title={t('auth.passwordUpdated.title')}>
        {t('auth.passwordUpdated.text')}
      </StatusMessage>
    </AuthScreen>
  );
}
