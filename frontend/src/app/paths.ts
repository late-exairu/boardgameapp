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
