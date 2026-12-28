import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiClient, buildUrl, onSessionEnded, refreshAccessToken, resolveApiUrl, tokenStorage } from './client';

const unsubscribers: Array<() => void> = [];
function listenSessionEnded() {
  const listener = vi.fn();
  unsubscribers.push(onSessionEnded(listener));
  return listener;
}

const fetchMock = vi.fn<typeof fetch>();
let cookies = '';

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
  cookies = 'XSRF-TOKEN=csrf-1';
  vi.stubGlobal('document', {
    get cookie() {
      return cookies;
    },
  });
});

afterEach(() => {
  unsubscribers.splice(0).forEach((unsubscribe) => unsubscribe());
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

  it('reads the backend "errors" field (string or array)', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ timestamp: 'now', errors: 'Invalid email or password' }, { status: 401 }),
    );
    await expect(apiClient.post('/auth/login', {}, { auth: false })).rejects.toMatchObject({
      status: 401,
      message: 'Invalid email or password',
    });

    fetchMock.mockResolvedValueOnce(
      jsonResponse({ errors: ['nickname size must be between 6 and 30', 'password must not be blank'] }, { status: 400 }),
    );
    await expect(apiClient.post('/auth/register', {})).rejects.toMatchObject({
      status: 400,
      message: 'nickname size must be between 6 and 30; password must not be blank',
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

describe('CSRF', () => {
  it('sends the XSRF-TOKEN cookie as X-XSRF-TOKEN on unsafe methods only', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({}));

    await apiClient.get('/x');
    expect(lastCall().headers.has('X-XSRF-TOKEN')).toBe(false);

    for (const call of [apiClient.post, apiClient.put, apiClient.patch]) {
      await call('/x', {});
      expect(lastCall().headers.get('X-XSRF-TOKEN')).toBe('csrf-1');
    }
    await apiClient.delete('/x');
    expect(lastCall().headers.get('X-XSRF-TOKEN')).toBe('csrf-1');
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it('asks GET /auth/csrf for the cookie first when it is missing', async () => {
    cookies = '';
    fetchMock.mockImplementation(async (url) => {
      if (String(url).endsWith('/auth/csrf')) {
        cookies = 'other=1; XSRF-TOKEN=fresh%3Dtoken';
        return new Response(null, { status: 204 });
      }
      return jsonResponse({ ok: true });
    });

    await apiClient.post('/auth/login', { email: 'a@b.c' }, { auth: false });

    expect(fetchMock.mock.calls.map(([url, init]) => `${init?.method} ${String(url)}`)).toEqual([
      'GET http://api.test/auth/csrf',
      'POST http://api.test/auth/login',
    ]);
    expect(lastCall().headers.get('X-XSRF-TOKEN')).toBe('fresh=token');
  });
});

describe('token refresh', () => {
  // Protected endpoint accepts only "new"; refresh returns "new".
  function backendWithExpiredToken() {
    fetchMock.mockImplementation(async (url, init) => {
      if (String(url).endsWith('/auth/refresh')) return jsonResponse({ token: 'new' });
      const auth = new Headers(init?.headers).get('Authorization');
      return auth === 'Bearer new' ? jsonResponse({ ok: true }) : jsonResponse({ errors: 'expired' }, { status: 401 });
    });
  }
  const refreshCalls = () => fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/auth/refresh'));

  it('refreshes on 401 and retries the request with the new token', async () => {
    tokenStorage.set('old');
    backendWithExpiredToken();

    await expect(apiClient.get('/private')).resolves.toEqual({ ok: true });

    const [, refreshInit] = refreshCalls()[0];
    expect(refreshInit?.method).toBe('POST');
    expect(refreshInit?.body).toBeUndefined();
    expect(new Headers(refreshInit?.headers).has('Authorization')).toBe(false);
    expect(new Headers(refreshInit?.headers).get('X-XSRF-TOKEN')).toBe('csrf-1');
    expect(tokenStorage.get()).toBe('new');
  });

  it('runs a single refresh for parallel 401s', async () => {
    tokenStorage.set('old');
    backendWithExpiredToken();

    const results = await Promise.all([apiClient.get('/a'), apiClient.get('/b'), apiClient.post('/c', {})]);

    expect(results).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
    expect(refreshCalls()).toHaveLength(1);
  });

  it('ends the session when refresh also returns 401', async () => {
    const sessionEnded = listenSessionEnded();
    tokenStorage.set('old');
    fetchMock.mockImplementation(async () => jsonResponse({ errors: 'Authentication is required' }, { status: 401 }));

    await expect(apiClient.get('/private')).rejects.toMatchObject({ status: 401, url: 'http://api.test/private' });
    expect(tokenStorage.get()).toBeNull();
    expect(sessionEnded).toHaveBeenCalledTimes(1);
  });

  it('keeps the session when refresh fails for another reason (e.g. offline)', async () => {
    const sessionEnded = listenSessionEnded();
    tokenStorage.set('old');
    fetchMock.mockImplementation(async (url) => {
      if (String(url).endsWith('/auth/refresh')) throw new TypeError('Failed to fetch');
      return jsonResponse({}, { status: 401 });
    });

    await expect(apiClient.get('/private')).rejects.toMatchObject({ status: 401 });
    expect(tokenStorage.get()).toBe('old');
    expect(sessionEnded).not.toHaveBeenCalled();
  });

  it('does not refresh for auth: false requests (wrong password on login)', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ errors: 'Invalid email or password' }, { status: 401 }));

    await expect(apiClient.post('/auth/login', {}, { auth: false })).rejects.toMatchObject({ status: 401 });
    expect(refreshCalls()).toHaveLength(0);
  });
});

describe('cross-tab refresh', () => {
  // Minimal Web Locks API: one holder at a time, the rest wait in a queue — like the browser.
  function installLocks() {
    let tail = Promise.resolve();
    const request = vi.fn((_name: string, task: () => Promise<unknown>) => {
      const run = tail.then(task);
      tail = run.then(
        () => undefined,
        () => undefined,
      );
      return run;
    });
    vi.stubGlobal('navigator', { locks: { request } });
    return request;
  }

  it('refreshes while holding the shared lock', async () => {
    const request = installLocks();
    tokenStorage.set('old');
    fetchMock.mockImplementation(async () => jsonResponse({ token: 'new' }));

    await expect(refreshAccessToken('old')).resolves.toBe('new');
    expect(request).toHaveBeenCalledWith('turnmemo:token-refresh', expect.any(Function));
  });

  it('skips its own refresh when another tab already stored a new token', async () => {
    installLocks();
    // Another tab refreshed while this one waited for the lock: localStorage already has "new".
    tokenStorage.set('new-from-other-tab');

    await expect(refreshAccessToken('old')).resolves.toBe('new-from-other-tab');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a request that failed with the old token retries with the token another tab stored', async () => {
    installLocks();
    tokenStorage.set('old');
    fetchMock.mockImplementation(async (url, init) => {
      if (String(url).endsWith('/auth/refresh')) throw new Error('must not refresh');
      const auth = new Headers(init?.headers).get('Authorization');
      if (auth === 'Bearer old') {
        tokenStorage.set('new-from-other-tab'); // the other tab finished meanwhile
        return jsonResponse({}, { status: 401 });
      }
      return jsonResponse({ ok: true });
    });

    await expect(apiClient.get('/private')).resolves.toEqual({ ok: true });
    expect(lastCall().headers.get('Authorization')).toBe('Bearer new-from-other-tab');
  });
});

describe('resolveApiUrl', () => {
  it('prefixes backend-relative paths with the API base URL only', () => {
    expect(resolveApiUrl('/users/alex/avatar')).toBe('http://api.test/users/alex/avatar');
    expect(resolveApiUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
    expect(resolveApiUrl('//cdn.example.com/a.jpg')).toBe('//cdn.example.com/a.jpg');
  });
});
