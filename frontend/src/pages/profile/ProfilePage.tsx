import { useState } from 'react';
import type { UserProfile } from '../../api/types';
import { paths } from '../../app/paths';
import { Avatar } from '../../components/ui/Avatar';
import { Banner } from '../../components/ui/Banner';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { MenuButton, MenuLink } from '../../components/ui/MenuRow';
import { useAuth } from '../../features/auth/authContext';
import { avatarSrc, fullName, initial, memberSince } from '../../features/profile/profile';
import { useMe } from '../../features/profile/queries';
import { t } from '../../web/i18n';
import styles from './profile.module.css';

/** 5.1 Profile (+ 5.5 Log out — confirm) */
export function ProfilePage() {
  const me = useMe();
  const { logout } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogOut() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // The session is forgotten locally anyway; the guard sends the user to the welcome screen.
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.userHeader}>
        <h1 className="t-h1">{t('profile.title')}</h1>
        {me.data ? (
          <UserSummary user={me.data} version={me.dataUpdatedAt} />
        ) : me.isError ? (
          <Banner title={t('profile.loadError')} text={t('common.genericError.text')} />
        ) : null}
      </div>

      <nav aria-label={t('profile.title')} className={styles.menu}>
        <MenuLink to={paths.statistics} icon="menuStats" label={t('profile.menu.stats')} />
        <MenuLink to={paths.profileEdit} icon="menuEditProfile" label={t('profile.menu.editProfile')} />
        <MenuLink to={paths.profilePassword} icon="menuLock" label={t('profile.menu.changePassword')} />
        <MenuButton icon="menuLogOut" label={t('profile.menu.logOut')} onClick={() => setConfirmOpen(true)} />
      </nav>

      <ConfirmDialog
        open={confirmOpen}
        title={t('profile.logOutConfirm.title')}
        text={t('profile.logOutConfirm.text')}
        confirmLabel={t('profile.logOutConfirm.confirm')}
        cancelLabel={t('profile.logOutConfirm.cancel')}
        busy={loggingOut}
        onConfirm={handleLogOut}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

function UserSummary({ user, version }: { user: UserProfile; version: number }) {
  const name = fullName(user);
  const since = memberSince(user.createdAt);

  return (
    <div className={styles.person}>
      <Avatar initial={initial(user)} src={avatarSrc(user.avatarUrl, version)} alt={t('profile.avatarAlt')} size={74} />
      <div className={styles.personInfo}>
        <div className={styles.nameBlock}>
          <p className={`${styles.nickname} t-h2`}>{user.nickname}</p>
          {name && <p className="t-body muted">{name}</p>}
        </div>
        {since && <p className="t-helper muted">{t('profile.memberSince', { date: since })}</p>}
      </div>
    </div>
  );
}
