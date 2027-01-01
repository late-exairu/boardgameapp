import { useState } from 'react';
import type { GameResponse } from '../../api/types';
import { paths } from '../../app/paths';
import { Banner } from '../../components/ui/Banner';
import { Button, ButtonLink } from '../../components/ui/Button';
import { IconButtonLink } from '../../components/ui/IconButton';
import { SearchField, SelectChip } from '../../components/ui/SearchField';
import { StatusMessage } from '../../components/ui/StatusMessage';
import { useMyCollection } from '../../features/collection/queries';
import { GameCard } from '../../features/games/GameCard';
import { filterAndSortGames, type CollectionSort } from '../../features/games/format';
import { t } from '../../web/i18n';
import styles from './CollectionPage.module.css';

const SORT_OPTIONS: ReadonlyArray<{ value: CollectionSort; label: string }> = [
  { value: 'recent', label: t('collection.sortRecent') },
  { value: 'title', label: t('collection.sortTitle') },
];

/** 2.1 Collection — empty, or 2.2 Collection with the user's games. */
export function CollectionPage() {
  const collection = useMyCollection();
  const total = collection.data?.totalElements ?? 0;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.topRow}>
          <h1 className="t-h1">{t('collection.title')}</h1>
          <IconButtonLink to={paths.games} icon="add" label={t('collection.addGame')} />
        </div>
        {total > 0 && (
          <p className="t-body muted">
            {total === 1 ? t('collection.countOne') : t('collection.countMany', { count: total })}
          </p>
        )}
      </header>

      {collection.isPending ? (
        <p className={`${styles.centered} t-body muted`} role="status">
          {t('collection.loading')}
        </p>
      ) : collection.isError ? (
        <div className={styles.error}>
          <Banner title={t('collection.loadError')} text={t('common.genericError.text')} />
          <Button variant="secondary" onClick={() => collection.refetch()} loading={collection.isFetching}>
            {t('collection.retry')}
          </Button>
        </div>
      ) : total === 0 ? (
        <StatusMessage
          variant="empty"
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
      ) : (
        <CollectionList games={collection.data.content} />
      )}
    </div>
  );
}

function CollectionList({ games }: { games: GameResponse[] }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<CollectionSort>('recent');
  const visible = filterAndSortGames(games, search, sort);

  return (
    <section className={styles.main}>
      <div className={styles.filters}>
        <SearchField
          label={t('collection.searchPlaceholder')}
          placeholder={t('collection.searchPlaceholder')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectChip label={t('collection.sortLabel')} value={sort} options={SORT_OPTIONS} onChange={setSort} />
      </div>
      {visible.length > 0 ? (
        <ul className={styles.grid}>
          {visible.map((game) => (
            <li key={game.id}>
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="t-body muted">{t('collection.noMatches')}</p>
      )}
    </section>
  );
}
