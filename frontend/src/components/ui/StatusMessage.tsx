import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './icons';
import styles from './StatusMessage.module.css';

interface StatusMessageProps {
  icon: IconName;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

/** Icon tile + title + text, centered. Used for empty states and confirmation screens. */
export function StatusMessage({ icon, title, children, action }: StatusMessageProps) {
  return (
    <div className={styles.message}>
      <div className={styles.tile}>
        <Icon name={icon} />
      </div>
      <div className={styles.text}>
        <h1 className="t-h1">{title}</h1>
        <p className="t-body muted">{children}</p>
      </div>
      {action}
    </div>
  );
}
