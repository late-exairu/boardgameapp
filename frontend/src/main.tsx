import '@fontsource-variable/inter';
import './styles/global.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { setSessionEndedHandler } from './api/client';
import { paths } from './app/paths';
import { router } from './app/router';

// The refresh token expired or was revoked: the API client already cleared the token.
setSessionEndedHandler(() => {
  void router.navigate(paths.login, { replace: true });
});

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found in index.html');

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
