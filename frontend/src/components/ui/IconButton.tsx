import { Link, type LinkProps } from 'react-router';
import { Icon } from './Icon';
import type { IconName } from './icons';
import styles from './IconButton.module.css';

interface IconButtonLinkProps extends LinkProps {
  icon: IconName;
  label: string;
}

/** 44×44 round touch target with a 24px icon (back button, "add" in page headers). */
export function IconButtonLink({ icon, label, className, ...rest }: IconButtonLinkProps) {
  return (
    <Link className={[styles.button, className].filter(Boolean).join(' ')} aria-label={label} {...rest}>
      <Icon name={icon} />
    </Link>
  );
}
