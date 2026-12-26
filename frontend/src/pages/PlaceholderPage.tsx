import type { ReactNode } from 'react';
import { t, type TranslationKey } from '../web/i18n';
import styles from './PlaceholderPage.module.css';

interface PlaceholderPageProps {
  titleKey: TranslationKey;
  children?: ReactNode;
}

// Temporary: replace with real pages once the UI/UX designs are ready.
export function PlaceholderPage({ titleKey, children }: PlaceholderPageProps) {
  return (
    <section className={styles.page}>
      <h1 className="t-h1">{t(titleKey)}</h1>
      <p className="t-body muted">{t('pages.placeholder')}</p>
      {children}
    </section>
  );
}
