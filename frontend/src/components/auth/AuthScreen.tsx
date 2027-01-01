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
  /**
   * "message": centered status screens — no gap under the back button.
   * "page": in-app screens like Edit profile — 16px top padding and gap (Figma 5.2–5.4).
   */
  variant?: 'form' | 'message' | 'page';
  children: ReactNode;
}

const variantClass = { form: '', message: styles.messageBody, page: styles.pageBody } as const;

export function AuthScreen({ backTo, footer, variant = 'form', children }: AuthScreenProps) {
  return (
    <div className={`${styles.screen} ${variant === 'page' ? styles.pageScreen : ''}`}>
      <div className={`${styles.body} ${variantClass[variant]}`}>
        {backTo !== undefined && (
          <div className={styles.header}>
            <IconButtonLink to={backTo} icon="arrowLeft" label={t('common.back')} align="start" />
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

/** Stack of full-width buttons at the bottom of message screens (16px apart; 12px on Welcome). */
export function AuthActions({ children, tight = false }: { children: ReactNode; tight?: boolean }) {
  return <div className={`${styles.actions} ${tight ? styles.actionsTight : ''}`}>{children}</div>;
}
