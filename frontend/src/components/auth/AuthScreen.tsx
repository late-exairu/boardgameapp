import type { ReactNode } from 'react';
import type { To } from 'react-router';
import { t } from '../../web/i18n';
import { IconButtonLink } from '../ui/IconButton';
import { TextLink } from '../ui/TextLink';
import styles from './AuthScreen.module.css';

interface AuthScreenProps {
  backTo?: To;
  /** Pinned to the bottom of the screen: a "log in / sign up" prompt or the action buttons. */
  footer?: ReactNode;
  /** "message": centered status screens — no gap under the back button, as in the design. */
  variant?: 'form' | 'message';
  children: ReactNode;
}

export function AuthScreen({ backTo, footer, variant = 'form', children }: AuthScreenProps) {
  return (
    <div className={styles.screen}>
      <div className={`${styles.body} ${variant === 'message' ? styles.messageBody : ''}`}>
        {backTo !== undefined && (
          <div className={styles.header}>
            <IconButtonLink to={backTo} icon="arrowLeft" label={t('common.back')} />
          </div>
        )}
        {children}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}

interface AuthPromptProps {
  text: string;
  linkText: string;
  to: To;
}

/** "Already have an account? Log in" row. */
export function AuthPrompt({ text, linkText, to }: AuthPromptProps) {
  return (
    <p className={styles.prompt}>
      <span className="t-body-l muted">{text}</span>
      <TextLink to={to}>{linkText}</TextLink>
    </p>
  );
}

/** Stack of full-width buttons at the bottom of message screens. */
export function AuthActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}
