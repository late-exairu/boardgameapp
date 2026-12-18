import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiClient, buildUrl, tokenStorage } from './client';

const fetchMock = vi.fn<typeof fetch>();

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, value),
  };
}

function jsonResponse(data: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
}

function lastCall(): { url: string; init: RequestInit; headers: Headers } {
  const [url, init = {}] = fetchMock.mock.calls.at(-1) ?? [];
  return { url: String(url), init, headers: new Headers(init.headers) };
}

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test/');
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('localStorage', createMemoryStorage());
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('buildUrl', () => {
  it('joins base URL and path without double slashes', () => {
    expect(buildUrl('/auth/test')).toBe('http://api.test/auth/test');
    expect(buildUrl('auth/test')).toBe('http://api.test/auth/test');
  });

  it('appends query params and skips null / undefined', () => {
    expect(buildUrl('/games', { page: 2, q: 'catan', empty: undefined, none: null })).toBe(
      'http://api.test/games?page=2&q=catan',
    );
  });

  it('supports a relative base URL (dev proxy)', () => {
    vi.stubEnv('VITE_API_URL', '/api');
    expect(buildUrl('/auth/test')).toBe('/api/auth/test');
  });

  it('throws a clear error when VITE_API_URL is missing', () => {
    vi.stubEnv('VITE_API_URL', '');
    expect(() => buildUrl('/x')).toThrow(/VITE_API_URL is not set/);
  });
});

describe('apiClient responses', () => {
  it('parses JSON responses with typing', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 1, email: 'a@b.c', nickname: 'max' }));

    const user = await apiClient.get<{ id: number; nickname: string }>('/users/1');

    expect(user).toEqual({ id: 1, email: 'a@b.c', nickname: 'max' });
    expect(lastCall().init.method).toBe('GET');
  });

  it('returns text for text/plain responses (GET /auth/test)', async () => {
    fetchMock.mockResolvedValue(
      new Response('Ok', { headers: { 'Content-Type': 'text/plain;charset=UTF-8' } }),
    );

    await expect(apiClient.get<string>('/auth/test')).resolves.toBe('Ok');
  });

  it('returns undefined for 204 No Content and empty bodies', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(apiClient.delete<void>('/items/1')).resolves.toBeUndefined();

    fetchMock.mockResolvedValueOnce(
      new Response('', { status: 200, headers: { 'Content-Type': 'application/json' } }),
    );
    await expect(apiClient.put('/items/1', { a: 1 })).resolves.toBeUndefined();
  });

  it('throws ApiError when a 2xx JSON response is malformed', async () => {
    fetchMock.mockResolvedValue(
      new Response('{oops', { headers: { 'Content-Type': 'application/json' } }),
    );

    await expect(apiClient.get('/x')).rejects.toMatchObject({ name: 'ApiError', status: 200 });
  });
});

describe('apiClient requests', () => {
  it('sends plain objects as JSON with Content-Type', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }));

    await apiClient.post('/auth/register', { email: 'a@b.c' });

    const { init, headers } = lastCall();
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"email":"a@b.c"}');
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  it('passes FormData through untouched and lets fetch set Content-Type', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    const form = new FormData();
    form.append('file', 'x');

    await apiClient.patch('/upload', form);

    const { init, headers } = lastCall();
    expect(init.body).toBe(form);
    expect(headers.has('Content-Type')).toBe(false);
  });

  it('merges custom headers and RequestInit options', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    const controller = new AbortController();

    await apiClient.get('/x', {
      headers: { 'X-Trace': '42' },
      credentials: 'include',
      signal: controller.signal,
    });

    const { init, headers } = lastCall();
    expect(headers.get('X-Trace')).toBe('42');
    expect(init.credentials).toBe('include');
    expect(init.signal).toBe(controller.signal);
  });

  it('attaches the Bearer token when stored, unless auth: false', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({}));
    tokenStorage.set('jwt-123');

    await apiClient.get('/private');
    expect(lastCall().headers.get('Authorization')).toBe('Bearer jwt-123');

    await apiClient.get('/public', { auth: false });
    expect(lastCall().headers.has('Authorization')).toBe(false);
  });
});

describe('apiClient errors', () => {
  it('throws ApiError with status and message from the JSON error body', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { status: 400, error: 'Bad Request', message: 'Passwords do not match' },
        { status: 400, statusText: 'Bad Request' },
      ),
    );

    const error = await apiClient.post('/auth/register', {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      message: 'Passwords do not match',
      url: 'http://api.test/auth/register',
      data: { error: 'Bad Request' },
    });
  });

  it('falls back to a generic message when the error body is empty', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 403, statusText: 'Forbidden' }));

    await expect(apiClient.get('/private')).rejects.toMatchObject({
      status: 403,
      message: 'Request failed with status 403 Forbidden',
    });
  });

  it('wraps network failures into ApiError with status 0', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    const error = await apiClient.get('/x').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).isNetworkError).toBe(true);
  });

  it('re-throws aborts unchanged', async () => {
    const abort = new DOMException('The operation was aborted.', 'AbortError');
    fetchMock.mockRejectedValue(abort);

    await expect(apiClient.get('/x')).rejects.toBe(abort);
  });
});
