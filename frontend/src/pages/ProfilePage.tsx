import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../features/auth/authContext';
import { t } from '../web/i18n';
import { PlaceholderPage } from './PlaceholderPage';

// No profile design yet: shows who is logged in (GET /users/me) and lets the user log out.
export function ProfilePage() {
  const { user, logout } = useAuth();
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
    <PlaceholderPage titleKey="pages.profile.title">
      {user && (
        <p className="t-body">
          <span className="t-body-l-strong">{user.nickname}</span>
          <span className="muted"> · {user.email}</span>
        </p>
      )}
      <Button variant="secondary" onClick={handleLogOut} loading={loggingOut}>
        {t('pages.profile.logOut')}
      </Button>
    </PlaceholderPage>
  );
}
