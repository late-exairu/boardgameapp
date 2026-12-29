import { useState } from 'react';
import styles from './Avatar.module.css';

interface AvatarProps {
  /** Shown when there is no photo (or it fails to load). */
  initial: string;
  src?: string | null;
  alt: string;
  size: number;
  busy?: boolean;
}

/** Round avatar: photo, or the user's initial on a neutral circle (Figma "Avatar", Size=L). */
export function Avatar({ initial, src, alt, size, busy = false }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPhoto = src && src !== failedSrc;

  return (
    <span
      className={`${styles.avatar} ${busy ? styles.busy : ''}`}
      style={{ width: size, height: size }}
      aria-busy={busy || undefined}
    >
      {showPhoto ? (
        <img className={styles.photo} src={src} alt={alt} onError={() => setFailedSrc(src)} />
      ) : (
        <span className={`${styles.initial} t-h1`} aria-hidden="true">
          {initial}
        </span>
      )}
    </span>
  );
}
