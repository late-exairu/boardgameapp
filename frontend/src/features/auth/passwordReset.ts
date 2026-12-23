// TODO: the backend has no password-reset endpoints yet (only /auth/login, /auth/register).
// The screens are wired to these stubs; replace their bodies with authApi calls once the
// endpoints exist in the API contract. Until then no email is sent and no password is changed.

export async function requestPasswordReset(email: string): Promise<void> {
  void email;
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  void token;
  void newPassword;
}
