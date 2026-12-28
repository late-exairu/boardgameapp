import { paths } from '../../app/paths';
import { ButtonLink } from '../../components/ui/Button';
import { IconButtonLink } from '../../components/ui/IconButton';
import { StatusMessage } from '../../components/ui/StatusMessage';
import { t } from '../../web/i18n';
import styles from './CollectionPage.module.css';

/**
 * 2.1 Collection — empty.
 * Always the empty state for now: the backend has no collection endpoints yet.
 */
export function CollectionPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className="t-h1">{t('collection.title')}</h1>
        <IconButtonLink to={paths.games} icon="add" label={t('collection.addGame')} />
      </header>
      <StatusMessage
        icon="game"
        title={t('collection.emptyTitle')}
        action={
          <ButtonLink to={paths.games} icon="addInButton" fullWidth={false} className={styles.addButton}>
            {t('collection.addGame')}
          </ButtonLink>
        }
      >
        {t('collection.emptyText')}
      </StatusMessage>
    </div>
  );
}
