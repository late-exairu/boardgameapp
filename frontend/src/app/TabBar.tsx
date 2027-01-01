import { Link, NavLink } from 'react-router';
import { Icon } from '../components/ui/Icon';
import type { IconName } from '../components/ui/icons';
import { t, type TranslationKey } from '../web/i18n';
import { paths } from './paths';
import styles from './TabBar.module.css';

interface Tab {
  to: string;
  icon: IconName;
  label: TranslationKey;
}

const leftTabs: Tab[] = [
  { to: paths.home, icon: 'navHome', label: 'nav.home' },
  { to: paths.collection, icon: 'navCollection', label: 'nav.collection' },
];

const rightTabs: Tab[] = [
  { to: paths.sessions, icon: 'navSessions', label: 'nav.sessions' },
  { to: paths.profile, icon: 'navProfile', label: 'nav.profile' },
];

function TabLink({ to, icon, label }: Tab) {
  return (
    <NavLink
      to={to}
      end={to === paths.home}
      className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}
    >
      <Icon name={icon} tint />
      <span className="t-caption">{t(label)}</span>
    </NavLink>
  );
}

export function TabBar() {
  return (
    <nav className={styles.tabBar} aria-label={t('nav.ariaLabel')}>
      {leftTabs.map((tab) => (
        <TabLink key={tab.to} {...tab} />
      ))}
      <Link to={paths.logSession} className={styles.logButton} aria-label={t('nav.logSession')}>
        <Icon name="addOnPrimary" tint />
      </Link>
      {rightTabs.map((tab) => (
        <TabLink key={tab.to} {...tab} />
      ))}
    </nav>
  );
}
