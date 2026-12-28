import { Link, type LinkProps } from 'react-router';
import styles from './TextLink.module.css';

export function TextLink({ className, ...rest }: LinkProps) {
  return <Link className={[styles.link, 't-link', className].filter(Boolean).join(' ')} {...rest} />;
}
