import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usersApi } from './users';

const fetchMock = vi.fn<typeof fetch>();
const store = new Map<string, string>([['turnmemo.accessToken', 'jwt']]);

beforeEach(() => {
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

const json = (data: unknown) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
const call = () => {
  const [url, init] = fetchMock.mock.calls[0];
  return { url, method: init?.method, body: init?.body, headers: new Headers(init?.headers) };
};

describe('usersApi', () => {
  it('updateMe sends PATCH /users/me as JSON with Bearer and CSRF', async () => {
    fetchMock.mockResolvedValue(json({ id: 1, email: 'a@b.c', nickname: 'alex_92', firstName: 'Alex' }));

    await expect(usersApi.updateMe({ nickname: 'alex_92', firstName: 'Alex', lastName: '' })).resolves.toMatchObject({
      firstName: 'Alex',
    });
    expect(call()).toMatchObject({ url: '/api/users/me', method: 'PATCH' });
    expect(call().body).toBe('{"nickname":"alex_92","firstName":"Alex","lastName":""}');
    expect(call().headers.get('Authorization')).toBe('Bearer jwt');
    expect(call().headers.get('X-XSRF-TOKEN')).toBe('csrf-1');
  });

  it('changePassword sends PATCH /users/me/password', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await usersApi.changePassword({ currentPassword: 'old123', newPassword: 'new123' });
    expect(call()).toMatchObject({ url: '/api/users/me/password', method: 'PATCH' });
  });

  it('uploadAvatar posts multipart with a "file" part and no manual Content-Type', async () => {
    fetchMock.mockResolvedValue(json({ avatarUrl: '/users/alex_92/avatar' }));
    const file = new Blob(['img'], { type: 'image/png' });

    await expect(usersApi.uploadAvatar(file)).resolves.toEqual({ avatarUrl: '/users/alex_92/avatar' });
    expect(call()).toMatchObject({ url: '/api/users/me/avatar', method: 'POST' });
    expect(call().body).toBeInstanceOf(FormData);
    expect((call().body as FormData).get('file')).toBeInstanceOf(Blob);
    expect(call().headers.has('Content-Type')).toBe(false);
  });

  it('deleteAvatar sends DELETE /users/me/avatar', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await usersApi.deleteAvatar();
    expect(call()).toMatchObject({ url: '/api/users/me/avatar', method: 'DELETE' });
  });
});
