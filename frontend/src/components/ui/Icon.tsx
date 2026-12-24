import type { CSSProperties } from 'react';
import styles from './Icon.module.css';
import { icons, type IconName } from './icons';

interface IconProps {
  name: IconName;
  /**
   * Paint the icon with the current text color (CSS mask) instead of its original stroke color.
   * Used where the color depends on state, e.g. the active tab or a spinner on a dark button.
   */
  tint?: boolean;
  className?: string;
}

export function Icon({ name, tint = false, className }: IconProps) {
  const { size, parts } = icons[name];

  return (
    <span
      className={[styles.icon, className].filter(Boolean).join(' ')}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {parts.map((part) => (
        <span key={part.src} className={styles.box} style={{ inset: part.inset }}>
          {tint ? (
            <span
              className={`${styles.box} ${styles.tinted}`}
              style={{ inset: part.bleed, '--icon-url': `url("${part.src}")` } as CSSProperties}
            />
          ) : (
            <span className={styles.box} style={{ inset: part.bleed }}>
              <img className={styles.image} src={part.src} alt="" />
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
