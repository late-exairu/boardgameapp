import { useId, useState, type InputHTMLAttributes } from 'react';
import { t } from '../../web/i18n';
import { Icon } from './Icon';
import styles from './TextField.module.css';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
  /** Shows a "clear" button while the field has a value. */
  onClear?: () => void;
}

export function TextField({ label, hint, error, onClear, type = 'text', className, value, ...inputProps }: TextFieldProps) {
  const id = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === 'password';
  const message = error ?? hint;
  const messageId = message ? `${id}-message` : undefined;
  const hasValue = value !== undefined && value !== '';

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className="t-label">
        {label}
      </label>
      <div className={styles.container}>
        <div className={`${styles.input} ${error ? styles.invalid : ''}`}>
          <input
            id={id}
            type={isPassword && passwordVisible ? 'text' : type}
            className={`${styles.control} t-body-l`}
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={messageId}
            {...inputProps}
          />
          {isPassword && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => setPasswordVisible((visible) => !visible)}
              aria-label={t(passwordVisible ? 'common.hidePassword' : 'common.showPassword')}
              aria-pressed={passwordVisible}
            >
              <Icon name={passwordVisible ? 'eyeOn' : 'eyeOff'} tint />
            </button>
          )}
          {onClear && hasValue && (
            <button type="button" className={styles.iconButton} onClick={onClear} aria-label={t('common.clear')}>
              <Icon name="close" tint />
            </button>
          )}
        </div>
        {message && (
          <p id={messageId} className={`${styles.message} ${error ? styles.errorMessage : ''} t-helper`}>
            {error && <Icon name="alert" />}
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
