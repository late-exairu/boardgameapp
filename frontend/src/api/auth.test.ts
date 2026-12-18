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
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('authApi', () => {
  it('login posts credentials to /auth/login and stores the token', async () => {
    fetchMock.mockResolvedValue(
      new Response('{"token":"jwt"}', { headers: { 'Content-Type': 'application/json' } }),
    );

    await expect(authApi.login({ email: 'a@b.c', password: 'secret1' })).resolves.toEqual({
      token: 'jwt',
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/login');
    expect(init?.method).toBe('POST');
    expect(tokenStorage.get()).toBe('jwt');
    expect(authApi.isAuthenticated()).toBe(true);
  });

  it('logout clears the token', () => {
    tokenStorage.set('jwt');
    authApi.logout();
    expect(authApi.isAuthenticated()).toBe(false);
  });

  it('test() calls GET /auth/test and returns the plain-text body', async () => {
    fetchMock.mockResolvedValue(new Response('Ok', { headers: { 'Content-Type': 'text/plain' } }));

    await expect(authApi.test()).resolves.toBe('Ok');
    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/test');
  });
});
