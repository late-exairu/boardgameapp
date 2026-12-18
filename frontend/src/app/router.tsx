import { createBrowserRouter } from 'react-router';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { AppLayout } from './AppLayout';
import { paths } from './paths';

export const router = createBrowserRouter([
  {
    path: paths.home,
    element: <AppLayout />,
    children: [
      { index: true, element: <PlaceholderPage titleKey="pages.home.title" /> },
      { path: paths.games, element: <PlaceholderPage titleKey="pages.games.title" /> },
      { path: paths.collection, element: <PlaceholderPage titleKey="pages.collection.title" /> },
      { path: paths.sessions, element: <PlaceholderPage titleKey="pages.sessions.title" /> },
      { path: paths.statistics, element: <PlaceholderPage titleKey="pages.statistics.title" /> },
      { path: paths.profile, element: <PlaceholderPage titleKey="pages.profile.title" /> },
      { path: paths.login, element: <PlaceholderPage titleKey="pages.login.title" /> },
      { path: paths.register, element: <PlaceholderPage titleKey="pages.register.title" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
