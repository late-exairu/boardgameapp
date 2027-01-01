import { createBrowserRouter, Navigate } from 'react-router';
import { CheckEmailPage } from '../pages/auth/CheckEmailPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { LogInPage } from '../pages/auth/LogInPage';
import { PasswordUpdatedPage } from '../pages/auth/PasswordUpdatedPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { SignUpPage } from '../pages/auth/SignUpPage';
import { WelcomePage } from '../pages/auth/WelcomePage';
import { CollectionPage } from '../pages/collection/CollectionPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { OnboardingPage } from '../pages/onboarding/OnboardingPage';
import { PlaceholderPage } from '../pages/PlaceholderPage';
import { ChangePasswordPage } from '../pages/profile/ChangePasswordPage';
import { EditProfilePage } from '../pages/profile/EditProfilePage';
import { ProfilePage } from '../pages/profile/ProfilePage';
import { AppLayout } from './AppLayout';
import { AuthLayout } from './AuthLayout';
import { GuestOnly, RequireAuth } from './guards';
import { onboardingStepPath, paths } from './paths';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: paths.onboarding, element: <Navigate to={onboardingStepPath(1)} replace /> },
          { path: `${paths.onboarding}/:step`, element: <OnboardingPage /> },
          { path: paths.welcome, element: <WelcomePage /> },
          { path: paths.register, element: <SignUpPage /> },
          { path: paths.login, element: <LogInPage /> },
        ],
      },
      // Password reset stays reachable when logged in: the link comes from an email.
      { path: paths.forgotPassword, element: <ForgotPasswordPage /> },
      { path: paths.forgotPasswordSent, element: <CheckEmailPage /> },
      { path: paths.resetPassword, element: <ResetPasswordPage /> },
      { path: paths.resetPasswordDone, element: <PasswordUpdatedPage /> },
      { path: paths.terms, element: <PlaceholderPage titleKey="pages.terms.title" /> },
      { path: paths.privacy, element: <PlaceholderPage titleKey="pages.privacy.title" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: paths.home, element: <PlaceholderPage titleKey="pages.home.title" /> },
          { path: paths.collection, element: <CollectionPage /> },
          { path: paths.games, element: <PlaceholderPage titleKey="pages.games.title" /> },
          { path: paths.sessions, element: <PlaceholderPage titleKey="pages.sessions.title" /> },
          { path: paths.logSession, element: <PlaceholderPage titleKey="pages.logSession.title" /> },
          { path: paths.statistics, element: <PlaceholderPage titleKey="pages.statistics.title" /> },
          { path: paths.profile, element: <ProfilePage /> },
        ],
      },
      // Full-screen forms without the tab bar (design 5.2–5.4).
      {
        element: <AuthLayout />,
        children: [
          { path: paths.profileEdit, element: <EditProfilePage /> },
          { path: paths.profilePassword, element: <ChangePasswordPage /> },
        ],
      },
    ],
  },
]);
