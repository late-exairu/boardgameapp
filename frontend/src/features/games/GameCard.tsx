import { resolveApiUrl } from '../../api/client';
import type { GameResponse } from '../../api/types';
import coverPlaceholder from '../../assets/icons/cover-placeholder.svg';
import { Icon } from '../../components/ui/Icon';
import { t } from '../../web/i18n';
import styles from './GameCard.module.css';
import { formatPlayers } from './format';

/** Game card from screen 2.2: square cover, title, players and play time. */
export function GameCard({ game }: { game: GameResponse }) {
  const players = formatPlayers(game);

  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        {game.imageUrl ? (
          <img className={styles.image} src={resolveApiUrl(game.imageUrl)} alt="" loading="lazy" />
        ) : (
          <img className={styles.placeholder} src={coverPlaceholder} alt="" />
        )}
      </div>
      <div className={styles.info}>
        <h2 className={`${styles.title} t-link`}>{game.title}</h2>
        {(players || game.playTime) && (
          <dl className={`${styles.meta} t-helper`}>
            {players && (
              <div className={styles.metaItem}>
                <dt>
                  <Icon name="people" tint />
                  <span className="visually-hidden">{t('game.players')}</span>
                </dt>
                <dd>{players}</dd>
              </div>
            )}
            {game.playTime ? (
              <div className={styles.metaItem}>
                <dt>
                  <Icon name="timeSmall" tint />
                  <span className="visually-hidden">{t('game.playTime')}</span>
                </dt>
                <dd>{t('game.minutes', { count: game.playTime })}</dd>
              </div>
            ) : null}
          </dl>
        )}
      </div>
    </article>
  );
}
