import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './icons';
import styles from './StatusMessage.module.css';

interface StatusMessageProps {
  icon: IconName;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  /**
   * "screen": a whole status screen (1.7, 1.9, 1.10) — 28px title, dark icon.
   * "empty": an empty state inside a page (2.1) — 20px title, muted icon.
   */
  variant?: 'screen' | 'empty';
}

/** Icon tile + title + text, centered. Used for empty states and confirmation screens. */
export function StatusMessage({ icon, title, children, action, variant = 'screen' }: StatusMessageProps) {
  return (
    <div className={`${styles.message} ${variant === 'empty' ? styles.empty : ''}`}>
      <div className={styles.tile}>
        <Icon name={icon} tint />
      </div>
      <div className={styles.text}>
        <h1 className={variant === 'empty' ? 't-h2' : 't-h1'}>{title}</h1>
        <p className="t-body muted">{children}</p>
      </div>
      {action}
    </div>
  );
}
