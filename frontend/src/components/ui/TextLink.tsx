import { Link, type LinkProps } from 'react-router';
import styles from './TextLink.module.css';

interface TextLinkProps extends LinkProps {
  /** "primary" (green, default) for prompts like "Create account"; "text" for e.g. "Forgot password?" on log in. */
  tone?: 'primary' | 'text';
}

export function TextLink({ tone = 'primary', className, ...rest }: TextLinkProps) {
  return <Link className={[styles.link, styles[tone], 't-link', className].filter(Boolean).join(' ')} {...rest} />;
}
