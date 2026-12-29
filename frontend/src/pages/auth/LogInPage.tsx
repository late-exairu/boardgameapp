import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { afterAuthPath, paths } from '../../app/paths';
import { AuthPrompt, AuthScreen } from '../../components/auth/AuthScreen';
import { Banner } from '../../components/ui/Banner';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/TextField';
import { TextLink } from '../../components/ui/TextLink';
import { useAuth } from '../../features/auth/authContext';
import { focusFirstInvalid } from '../../features/auth/focusFirstInvalid';
import { isInvalidCredentials } from '../../features/auth/serverErrors';
import {
  hasErrors,
  validateLogIn,
  withoutField,
  type FieldErrors,
  type LogInValues,
} from '../../features/auth/validation';
import { t } from '../../web/i18n';
import styles from './auth.module.css';

type FormBanner = 'invalidCredentials' | 'generic' | null;

/** 1.4 Log in, 1.5 Log in — wrong credentials */
export function LogInPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<LogInValues>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<keyof LogInValues>>({});
  const [banner, setBanner] = useState<FormBanner>(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = (field: keyof LogInValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => withoutField(current, field));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner(null);

    const validationErrors = validateLogIn(values);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      focusFirstInvalid(formRef.current);
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      navigate(afterAuthPath, { replace: true });
    } catch (error) {
      setBanner(isInvalidCredentials(error) ? 'invalidCredentials' : 'generic');
      setSubmitting(false);
    }
  }

  return (
    <AuthScreen
      backTo={paths.welcome}
      footer={<AuthPrompt text={t('auth.logIn.noAccount')} linkText={t('auth.logIn.createAccount')} to={paths.register} />}
    >
      <form ref={formRef} className={styles.formLoose} onSubmit={handleSubmit} noValidate>
        <div className={styles.formContainer}>
          <h1 className="t-h1">{t('auth.logIn.title')}</h1>
          {banner === 'invalidCredentials' && (
            <Banner title={t('auth.errors.invalidCredentials.title')} text={t('auth.errors.invalidCredentials.text')} />
          )}
          {banner === 'generic' && (
            <Banner title={t('common.genericError.title')} text={t('common.genericError.text')} />
          )}
          <div className={styles.fieldsWrapper}>
            <div className={styles.fields}>
              <TextField
                label={t('auth.fields.email')}
                placeholder={t('auth.fields.emailPlaceholder')}
                error={errors.email && t(errors.email)}
                value={values.email}
                onChange={(event) => setField('email', event.target.value)}
                onClear={() => setField('email', '')}
                type="email"
                autoComplete="email"
                inputMode="email"
              />
              <TextField
                label={t('auth.fields.password')}
                placeholder={t('auth.fields.currentPasswordPlaceholder')}
                error={errors.password && t(errors.password)}
                value={values.password}
                onChange={(event) => setField('password', event.target.value)}
                type="password"
                autoComplete="current-password"
              />
            </div>
            <TextLink to={paths.forgotPassword}>{t('auth.logIn.forgotPassword')}</TextLink>
          </div>
        </div>
        <Button type="submit" loading={submitting}>
          {t('auth.logIn.submit')}
        </Button>
      </form>
    </AuthScreen>
  );
}
