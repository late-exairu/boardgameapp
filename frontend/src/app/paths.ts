export const paths = {
  home: '/',
  collection: '/collection',
  games: '/games',
  sessions: '/sessions',
  logSession: '/sessions/new',
  statistics: '/statistics',
  profile: '/profile',
  profileEdit: '/profile/edit',
  profilePassword: '/profile/password',

  onboarding: '/onboarding',
  welcome: '/welcome',
  register: '/register',
  login: '/login',
  forgotPassword: '/forgot-password',
  forgotPasswordSent: '/forgot-password/sent',
  resetPassword: '/reset-password',
  resetPasswordDone: '/reset-password/done',
  terms: '/terms',
  privacy: '/privacy',
} as const;

/** Where the user lands after logging in or signing up (design screen 2.1). */
export const afterAuthPath = paths.collection;

/** Onboarding step URL, 1-based: /onboarding/1 … /onboarding/3 (design 1.0a–c). */
export const onboardingStepPath = (step: number) => `${paths.onboarding}/${step}`;
