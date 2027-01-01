import { Link, type LinkProps } from 'react-router';
import { Icon } from './Icon';
import type { IconName } from './icons';
import styles from './IconButton.module.css';

interface IconButtonLinkProps extends LinkProps {
  icon: IconName;
  label: string;
  /** "start": icon on the left edge of the 44px target, as the design's back button. */
  align?: 'center' | 'start';
}

/** 44×44 round touch target with a 24px icon (back button, "add" in page headers). */
export function IconButtonLink({ icon, label, align = 'center', className, ...rest }: IconButtonLinkProps) {
  return (
    <Link
      className={[styles.button, align === 'start' && styles.start, className].filter(Boolean).join(' ')}
      aria-label={label}
      {...rest}
    >
      <Icon name={icon} tint />
    </Link>
  );
}
