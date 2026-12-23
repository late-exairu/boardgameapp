import { useState } from 'react';
import { useNavigate } from 'react-router';
import { authApi } from '../api/auth';
import { paths } from '../app/paths';
import { Button } from '../components/ui/Button';
import { t } from '../web/i18n';
import { PlaceholderPage } from './PlaceholderPage';

// No profile design yet; only a way to log out so the auth flow can be tested end to end.
export function ProfilePage() {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogOut() {
    setLoggingOut(true);
    try {
      await authApi.logout();
    } catch {
      // The local session is cleared anyway; the server session expires on its own.
    }
    navigate(paths.welcome, { replace: true });
  }

  return (
    <PlaceholderPage titleKey="pages.profile.title">
      <Button variant="secondary" onClick={handleLogOut} loading={loggingOut}>
        {t('pages.profile.logOut')}
      </Button>
    </PlaceholderPage>
  );
}
