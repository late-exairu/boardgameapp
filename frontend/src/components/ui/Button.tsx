import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import styles from './Button.module.css';
import { Icon } from './Icon';
import type { IconName } from './icons';

type Variant = 'primary' | 'secondary';

interface CommonProps {
  variant?: Variant;
  /** Stretch to the container width (default). Set false for "hug content" buttons. */
  fullWidth?: boolean;
  icon?: IconName;
  children: ReactNode;
}

function classNames(variant: Variant, fullWidth: boolean, extra?: string) {
  return [styles.button, styles[variant], fullWidth && styles.fullWidth, extra].filter(Boolean).join(' ');
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    loading?: boolean;
  };

export function Button({
  variant = 'primary',
  fullWidth = true,
  icon,
  loading = false,
  disabled,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(variant, fullWidth, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Icon name="loading" tint className={styles.spinner} /> : icon && <Icon name={icon} tint />}
      <span className="t-body-l-strong">{children}</span>
    </button>
  );
}

type ButtonLinkProps = CommonProps & Omit<LinkProps, 'children'>;

export function ButtonLink({ variant = 'primary', fullWidth = true, icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={classNames(variant, fullWidth, className)} {...rest}>
      {icon && <Icon name={icon} tint />}
      <span className="t-body-l-strong">{children}</span>
    </Link>
  );
}
