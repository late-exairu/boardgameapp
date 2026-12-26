import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { authApi } from '../../api/auth';
import { paths } from '../../app/paths';
import { AuthPrompt, AuthScreen } from '../../components/auth/AuthScreen';
import { Banner } from '../../components/ui/Banner';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/TextField';
import { mapForgotPasswordError } from '../../features/auth/serverErrors';
import { validateEmail } from '../../features/auth/validation';
import { t, type TranslationKey } from '../../web/i18n';
import styles from './auth.module.css';

export interface CheckEmailState {
  email: string;
}

/** 1.6 Forgot password */
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<TranslationKey>();
  const [genericError, setGenericError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGenericError(false);

    const validationError = validateEmail(email);
    setError(validationError);
    if (validationError) return;

    const address = email.trim();
    setSubmitting(true);
    try {
      // 202 whether or not the account exists, so the next screen says "if an account exists".
      await authApi.forgotPassword({ email: address });
      navigate(paths.forgotPasswordSent, { state: { email: address } satisfies CheckEmailState });
    } catch (submitError) {
      setSubmitting(false);
      const fieldError = mapForgotPasswordError(submitError);
      if (fieldError) setError(fieldError);
      else setGenericError(true);
    }
  }

  return (
    <AuthScreen
      backTo={paths.login}
      footer={
        <AuthPrompt text={t('auth.forgotPassword.remembered')} linkText={t('auth.forgotPassword.logIn')} to={paths.login} />
      }
    >
      <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
        <div className={styles.header}>
          <h1 className="t-h1">{t('auth.forgotPassword.title')}</h1>
          <p className="t-body-l">{t('auth.forgotPassword.text')}</p>
        </div>
        {genericError && <Banner title={t('common.genericError.title')} text={t('common.genericError.text')} />}
        <TextField
          label={t('auth.fields.email')}
          placeholder={t('auth.fields.emailPlaceholder')}
          error={error && t(error)}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(undefined);
          }}
          type="email"
          autoComplete="email"
          inputMode="email"
        />
        <Button type="submit" loading={submitting}>
          {t('auth.forgotPassword.submit')}
        </Button>
      </form>
    </AuthScreen>
  );
}
