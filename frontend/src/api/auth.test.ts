import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi } from './auth';
import { tokenStorage } from './client';

const fetchMock = vi.fn<typeof fetch>();
const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubEnv('VITE_API_URL', '/api');
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
  vi.stubGlobal('document', { cookie: 'XSRF-TOKEN=csrf-1' });
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const call = (index: number) => {
  const [url, init] = fetchMock.mock.calls[index];
  return { url, method: init?.method, headers: new Headers(init?.headers) };
};

describe('authApi', () => {
  it('login posts credentials to /auth/login without Bearer and stores the token', async () => {
    tokenStorage.set('stale');
    fetchMock.mockResolvedValue(
      new Response('{"token":"jwt"}', { headers: { 'Content-Type': 'application/json' } }),
    );

    await expect(authApi.login({ email: 'a@b.c', password: 'secret1' })).resolves.toEqual({
      token: 'jwt',
    });

    expect(call(0)).toMatchObject({ url: '/api/auth/login', method: 'POST' });
    expect(call(0).headers.has('Authorization')).toBe(false);
    expect(call(0).headers.get('X-XSRF-TOKEN')).toBe('csrf-1');
    expect(tokenStorage.get()).toBe('jwt');
    expect(authApi.isAuthenticated()).toBe(true);
  });

  it('logout calls POST /auth/logout and clears the token', async () => {
    tokenStorage.set('jwt');
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await authApi.logout();

    expect(call(0)).toMatchObject({ url: '/api/auth/logout', method: 'POST' });
    expect(authApi.isAuthenticated()).toBe(false);
  });

  it('logout clears the token even if the request fails', async () => {
    tokenStorage.set('jwt');
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(authApi.logout()).rejects.toMatchObject({ status: 0 });
    expect(authApi.isAuthenticated()).toBe(false);
  });

  it('logoutAll sends the Bearer token to /auth/logout-all', async () => {
    tokenStorage.set('jwt');
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await authApi.logoutAll();

    expect(call(0)).toMatchObject({ url: '/api/auth/logout-all', method: 'POST' });
    expect(call(0).headers.get('Authorization')).toBe('Bearer jwt');
    expect(authApi.isAuthenticated()).toBe(false);
  });

  it('forgotPassword posts the email to /auth/forgot-password with CSRF and without Bearer', async () => {
    tokenStorage.set('jwt');
    fetchMock.mockResolvedValue(new Response(null, { status: 202 }));

    await expect(authApi.forgotPassword({ email: 'a@b.c' })).resolves.toBeUndefined();

    const [, init] = fetchMock.mock.calls[0];
    expect(call(0)).toMatchObject({ url: '/api/auth/forgot-password', method: 'POST' });
    expect(init?.body).toBe('{"email":"a@b.c"}');
    expect(call(0).headers.has('Authorization')).toBe(false);
    expect(call(0).headers.get('X-XSRF-TOKEN')).toBe('csrf-1');
  });

  it('resetPassword posts token + new password and drops the local session', async () => {
    tokenStorage.set('jwt');
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await authApi.resetPassword({ token: 'tok', newPassword: 'newpass123' });

    const [, init] = fetchMock.mock.calls[0];
    expect(call(0)).toMatchObject({ url: '/api/auth/reset-password', method: 'POST' });
    expect(init?.body).toBe('{"token":"tok","newPassword":"newpass123"}');
    expect(authApi.isAuthenticated()).toBe(false);
  });

  it('resetPassword keeps the session when the backend rejects the link', async () => {
    tokenStorage.set('jwt');
    fetchMock.mockResolvedValue(
      new Response('{"errors":"Invalid or expired reset link"}', {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(authApi.resetPassword({ token: 'bad', newPassword: 'newpass123' })).rejects.toMatchObject({
      status: 400,
      message: 'Invalid or expired reset link',
    });
    expect(authApi.isAuthenticated()).toBe(true);
  });

  it('test() calls GET /auth/test and returns the plain-text body', async () => {
    fetchMock.mockResolvedValue(new Response('Ok', { headers: { 'Content-Type': 'text/plain' } }));

    await expect(authApi.test()).resolves.toBe('Ok');
    expect(call(0).url).toBe('/api/auth/test');
  });
});
