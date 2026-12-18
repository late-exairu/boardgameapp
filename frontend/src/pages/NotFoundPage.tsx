import { Link } from 'react-router';
import { paths } from '../app/paths';
import { t } from '../web/i18n';

export function NotFoundPage() {
  return (
    <section>
      <h1>{t('pages.notFound.title')}</h1>
      <Link to={paths.home}>{t('pages.notFound.backHome')}</Link>
    </section>
  );
}
