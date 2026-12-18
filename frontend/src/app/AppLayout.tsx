import { NavLink, Outlet } from 'react-router';
import { t, type TranslationKey } from '../web/i18n';
import { paths } from './paths';

const mainNav: ReadonlyArray<{ to: string; label: TranslationKey }> = [
  { to: paths.games, label: 'nav.games' },
  { to: paths.collection, label: 'nav.collection' },
  { to: paths.sessions, label: 'nav.sessions' },
  { to: paths.statistics, label: 'nav.statistics' },
  { to: paths.profile, label: 'nav.profile' },
];

const authNav: ReadonlyArray<{ to: string; label: TranslationKey }> = [
  { to: paths.login, label: 'nav.login' },
  { to: paths.register, label: 'nav.register' },
];

export function AppLayout() {
  return (
    <>
      <header>
        <NavLink to={paths.home} end>
          {t('app.name')}
        </NavLink>
        <nav aria-label={t('nav.ariaLabel')}>
          <ul>
            {mainNav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to}>{t(item.label)}</NavLink>
              </li>
            ))}
          </ul>
          <ul>
            {authNav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to}>{t(item.label)}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
