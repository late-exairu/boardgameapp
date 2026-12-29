import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router';
import { Icon } from './Icon';
import type { IconName } from './icons';
import styles from './MenuRow.module.css';

interface RowContentProps {
  icon: IconName;
  label: string;
  chevron?: boolean;
}

function RowContent({ icon, label, chevron }: RowContentProps) {
  return (
    <>
      <span className={styles.left}>
        <Icon name={icon} tint />
        <span className="t-body-l-strong">{label}</span>
      </span>
      {chevron && <Icon name="chevronRight" tint />}
    </>
  );
}

/** 56px row of an action list (profile "Account actions"): navigates somewhere, so it has a chevron. */
export function MenuLink({ icon, label, ...linkProps }: Omit<RowContentProps, 'chevron'> & Omit<LinkProps, 'children'>) {
  return (
    <Link className={styles.row} {...linkProps}>
      <RowContent icon={icon} label={label} chevron />
    </Link>
  );
}

/** Same row for an action on this screen (e.g. Log out) — no chevron. */
export function MenuButton({
  icon,
  label,
  ...buttonProps
}: Omit<RowContentProps, 'chevron'> & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  return (
    <button type="button" className={styles.row} {...buttonProps}>
      <RowContent icon={icon} label={label} />
    </button>
  );
}
