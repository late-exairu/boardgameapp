import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { authApi } from '../../api/auth';
import { afterAuthPath, paths } from '../../app/paths';
import { AuthPrompt, AuthScreen } from '../../components/auth/AuthScreen';
import { Banner } from '../../components/ui/Banner';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/TextField';
import { useAuth } from '../../features/auth/authContext';
import { mapSignUpError } from '../../features/auth/serverErrors';
import {
  hasErrors,
  validateSignUp,
  withoutField,
  type FieldErrors,
  type SignUpValues,
} from '../../features/auth/validation';
import { focusFirstInvalid } from '../../features/auth/focusFirstInvalid';
import { t } from '../../web/i18n';
import styles from './auth.module.css';

/** 1.2 Sign up, 1.3 Sign up — validation errors */
export function SignUpPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<SignUpValues>({ nickname: '', email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<keyof SignUpValues>>({});
  const [genericError, setGenericError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof SignUpValues) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => withoutField(current, field));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGenericError(false);

    const validationErrors = validateSignUp(values);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      focusFirstInvalid(formRef.current);
      return;
    }

    const credentials = { email: values.email.trim(), password: values.password };
    setSubmitting(true);
    try {
      await authApi.register({ ...credentials, nickname: values.nickname.trim() });
    } catch (error) {
      const result = mapSignUpError(error);
      if (result.kind === 'fields') {
        setErrors(result.errors);
        focusFirstInvalid(formRef.current);
      } else {
        setGenericError(true);
      }
      setSubmitting(false);
      return;
    }

    try {
      await login(credentials);
      navigate(afterAuthPath, { replace: true });
    } catch {
      // The account exists now; let the user log in manually.
      navigate(paths.login, { replace: true });
    }
  }

  return (
    <AuthScreen
      backTo={paths.welcome}
      footer={<AuthPrompt text={t('auth.signUp.haveAccount')} linkText={t('auth.signUp.logIn')} to={paths.login} />}
    >
      <form ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.formContainer}>
          <h1 className="t-h1">{t('auth.signUp.title')}</h1>
          {genericError && <Banner title={t('common.genericError.title')} text={t('common.genericError.text')} />}
          <div className={styles.fields}>
            <TextField
              label={t('auth.fields.nickname')}
              placeholder={t('auth.fields.nicknamePlaceholder')}
              hint={t('auth.fields.nicknameHint')}
              error={errors.nickname && t(errors.nickname)}
              value={values.nickname}
              onChange={update('nickname')}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
            />
            <TextField
              label={t('auth.fields.email')}
              placeholder={t('auth.fields.emailPlaceholder')}
              error={errors.email && t(errors.email)}
              value={values.email}
              onChange={update('email')}
              type="email"
              autoComplete="email"
              inputMode="email"
            />
            <TextField
              label={t('auth.fields.password')}
              placeholder={t('auth.fields.createPasswordPlaceholder')}
              hint={t('auth.fields.passwordHint')}
              error={errors.password && t(errors.password)}
              value={values.password}
              onChange={update('password')}
              type="password"
              autoComplete="new-password"
            />
          </div>
          <p className="t-helper muted">
            {t('auth.signUp.termsPrefix')}
            <Link to={paths.terms} className={styles.inlineLink}>
              {t('auth.signUp.termsOfUse')}
            </Link>
            {t('auth.signUp.termsAnd')}
            <Link to={paths.privacy} className={styles.inlineLink}>
              {t('auth.signUp.privacyPolicy')}
            </Link>
            .
          </p>
        </div>
        <Button type="submit" loading={submitting}>
          {t('auth.signUp.submit')}
        </Button>
      </form>
    </AuthScreen>
  );
}
