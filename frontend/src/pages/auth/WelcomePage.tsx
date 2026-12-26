import { paths } from '../../app/paths';
import { AuthActions, AuthScreen } from '../../components/auth/AuthScreen';
import { ButtonLink } from '../../components/ui/Button';
import { t } from '../../web/i18n';
import styles from './auth.module.css';

/** 1.1 Welcome */
export function WelcomePage() {
  return (
    <AuthScreen
      footer={
        <AuthActions>
          <ButtonLink to={paths.register}>{t('auth.welcome.getStarted')}</ButtonLink>
          <ButtonLink to={paths.login} variant="secondary">
            {t('auth.welcome.logIn')}
          </ButtonLink>
        </AuthActions>
      }
    >
      <div className={styles.hero}>
        {/* Placeholder box from the design until the real logo is delivered. */}
        <div className={styles.logo} aria-hidden="true">
          <span className="t-helper">{t('common.logoPlaceholder')}</span>
        </div>
        <div className={styles.heroText}>
          <p className="t-h2">{t('app.name')}</p>
          <div className={styles.heroTitle}>
            <h1 className="t-display">{t('auth.welcome.title')}</h1>
            <p className="t-body-l-strong muted">{t('auth.welcome.tagline')}</p>
          </div>
        </div>
      </div>
    </AuthScreen>
  );
}
