import { paths } from '../app/paths';
import { TextLink } from '../components/ui/TextLink';
import { t } from '../web/i18n';
import styles from './PlaceholderPage.module.css';

export function NotFoundPage() {
  return (
    <section className={styles.page}>
      <h1 className="t-h1">{t('pages.notFound.title')}</h1>
      <TextLink to={paths.home}>{t('pages.notFound.backHome')}</TextLink>
    </section>
  );
}
