import { Icon } from './Icon';
import styles from './Banner.module.css';

interface BannerProps {
  title: string;
  text?: string;
}

export function Banner({ title, text }: BannerProps) {
  return (
    <div className={styles.banner} role="alert">
      <Icon name="alert" />
      <div className={styles.content}>
        <p className="t-link">{title}</p>
        {text && <p className="t-body-s muted">{text}</p>}
      </div>
    </div>
  );
}
