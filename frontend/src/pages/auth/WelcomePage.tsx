import { paths } from '../../app/paths';
import logoWordmark from '../../assets/brand/logo-wordmark@2x.png';
import { AuthActions, AuthScreen } from '../../components/auth/AuthScreen';
import { ButtonLink } from '../../components/ui/Button';
import { t } from '../../web/i18n';
import styles from './auth.module.css';

/** 1.1 Welcome */
export function WelcomePage() {
  return (
    <AuthScreen
      footer={
        <AuthActions tight>
          <ButtonLink to={paths.register}>{t('auth.welcome.getStarted')}</ButtonLink>
          <ButtonLink to={paths.login} variant="secondary">
            {t('auth.welcome.logIn')}
          </ButtonLink>
        </AuthActions>
      }
    >
      <div className={styles.hero}>
        {/* Cut from the 2x design export; swap for the designer's SVG when it is delivered. */}
        <img className={styles.logo} src={logoWordmark} alt={t('app.name')} width={198} height={245} />
        <div className={styles.heroTitle}>
          <h1 className="t-display">{t('auth.welcome.title')}</h1>
          <p className="t-body-l muted">{t('auth.welcome.tagline')}</p>
        </div>
      </div>
    </AuthScreen>
  );
}
