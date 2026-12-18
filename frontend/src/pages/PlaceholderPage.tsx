import { t, type TranslationKey } from '../web/i18n';

interface PlaceholderPageProps {
  titleKey: TranslationKey;
}

// Temporary: replace with real pages once the UI/UX designs are ready.
export function PlaceholderPage({ titleKey }: PlaceholderPageProps) {
  return (
    <section>
      <h1>{t(titleKey)}</h1>
      <p>{t('pages.placeholder')}</p>
    </section>
  );
}
