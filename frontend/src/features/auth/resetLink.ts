const TOKEN_MAX_LENGTH = 128; // backend: @Size(max = 128)

/**
 * The reset email links to `/reset-password#token=…`. The token sits in the URL fragment so it is
 * never sent to a server or written to access logs.
 */
export function parseResetToken(hash: string): string | null {
  const token = new URLSearchParams(hash.replace(/^#/, '')).get('token')?.trim();
  return token && token.length <= TOKEN_MAX_LENGTH ? token : null;
}
