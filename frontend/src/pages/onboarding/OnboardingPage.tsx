import { useNavigate, useParams } from 'react-router';
import { onboardingStepPath, paths } from '../../app/paths';
import { Button } from '../../components/ui/Button';
import { IconButtonLink } from '../../components/ui/IconButton';
import { TextLink } from '../../components/ui/TextLink';
import { ONBOARDING_STEPS, markOnboardingSeen, parseStep } from '../../features/onboarding/onboarding';
import { t } from '../../web/i18n';
import styles from './onboarding.module.css';

/** 1.0a Collection, 1.0b Log a play, 1.0c Stats — shown once before the Welcome screen. */
export function OnboardingPage() {
  const navigate = useNavigate();
  const step = parseStep(useParams().step);
  const total = ONBOARDING_STEPS.length;
  const { image, title, text } = ONBOARDING_STEPS[step - 1];
  const isLast = step === total;

  function finish() {
    markOnboardingSeen();
    navigate(paths.welcome, { replace: true });
  }

  return (
    <div className={styles.screen}>
      <div className={styles.topBar}>
        {step > 1 ? (
          <IconButtonLink to={onboardingStepPath(step - 1)} icon="arrowLeft" label={t('common.back')} align="start" />
        ) : (
          <span />
        )}
        {!isLast && (
          <TextLink to={paths.welcome} onClick={markOnboardingSeen} replace>
            {t('onboarding.skip')}
          </TextLink>
        )}
      </div>

      <img className={styles.illustration} src={image} alt="" width={342} height={556} />

      <div className={styles.text}>
        <h1 className="t-h1">{t(title)}</h1>
        <p className="t-body-l muted">{t(text)}</p>
      </div>

      <div className={styles.dots} role="img" aria-label={t('onboarding.progress', { current: step, total })}>
        {ONBOARDING_STEPS.map((item, index) => (
          <span key={item.title} className={`${styles.dot} ${index + 1 === step ? styles.dotActive : ''}`} />
        ))}
      </div>

      <div className={styles.action}>
        {isLast ? (
          <Button onClick={finish}>{t('onboarding.start')}</Button>
        ) : (
          <Button onClick={() => navigate(onboardingStepPath(step + 1))}>{t('onboarding.next')}</Button>
        )}
      </div>
    </div>
  );
}
