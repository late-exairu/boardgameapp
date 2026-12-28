import type {
  HttpMethod,
  QueryParams,
  RequestOptions,
  RequestOptionsWithoutBody,
} from './types';

interface ApiErrorParams {
  message: string;
  status: number;
  url: string;
  statusText?: string;
  data?: unknown;
  cause?: unknown;
}

/**
 * Thrown for every failed request. `status` is 0 when there was no response (network/CORS error).
 * Aborted requests are re-thrown unchanged, not wrapped in ApiError.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly url: string;
  readonly data: unknown;

  constructor({ message, status, url, statusText = '', data, cause }: ApiErrorParams) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.statusText = statusText;
    this.url = url;
    this.data = data;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

const TOKEN_KEY = 'turnmemo.accessToken';

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null; // storage can be disabled by browser privacy settings
  }
}

export const tokenStorage = {
  get: (): string | null => getStorage()?.getItem(TOKEN_KEY) ?? null,
  set: (token: string): void => getStorage()?.setItem(TOKEN_KEY, token),
  clear: (): void => getStorage()?.removeItem(TOKEN_KEY),
};

// Read on every call (not once at import) so tests can stub VITE_API_URL.
export function getBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL?.trim();
  if (!raw) {
    throw new Error(
      'VITE_API_URL is not set. Copy frontend/.env.example to frontend/.env and restart the dev server.',
    );
  }
  return raw.replace(/\/+$/, '');
}

/** Backend image URLs may be relative ("/users/x/avatar"): those go through the API base URL. */
export function resolveApiUrl(url: string): string {
  return url.startsWith('/') && !url.startsWith('//') ? `${getBaseUrl()}${url}` : url;
}

export function buildUrl(path: string, query?: QueryParams): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  let url = `${getBaseUrl()}${normalizedPath}`;

  if (query) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== null && value !== undefined) params.append(key, String(value));
    }
    const qs = params.toString();
    if (qs) url += `${url.includes('?') ? '&' : '?'}${qs}`;
  }

  return url;
}

const JSON_CONTENT_TYPE = /[/+]json\b/i;

function isNativeBody(body: unknown): body is BodyInit {
  return (
    typeof body === 'string' ||
    body instanceof FormData ||
    body instanceof Blob ||
    body instanceof URLSearchParams ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body) ||
    (typeof ReadableStream !== 'undefined' && body instanceof ReadableStream)
  );
}

// Parses by Content-Type, not by status: backend endpoints may return plain text (e.g. GET /auth/test).
// Invalid JSON throws only when `strict`; error bodies fall back to raw text.
async function readBody(response: Response, strict: boolean): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return undefined;

  const text = await response.text();
  if (text === '') return undefined;

  const contentType = response.headers.get('Content-Type') ?? '';
  if (!JSON_CONTENT_TYPE.test(contentType)) return text;

  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (strict) throw error;
    return text;
  }
}

/**
 * Messages from the backend error body. The backend's exception handler sends `errors` as a string
 * or, for validation failures, as an array like ["nickname size must be between 6 and 30"].
 */
export function getErrorList(data: unknown): string[] {
  if (!data || typeof data !== 'object') return [];
  const { errors } = data as { errors?: unknown };
  if (typeof errors === 'string') return errors.trim() ? [errors] : [];
  if (Array.isArray(errors)) return errors.filter((e): e is string => typeof e === 'string' && e.trim() !== '');
  return [];
}

function getErrorMessage(data: unknown, response: Response): string {
  const errors = getErrorList(data);
  if (errors.length) return errors.join('; ');
  if (data && typeof data === 'object') {
    const { message, error } = data as { message?: unknown; error?: unknown };
    if (typeof message === 'string' && message.trim()) return message;
    if (typeof error === 'string' && error.trim()) return error;
  }
  if (typeof data === 'string' && data.trim() && data.length <= 500) return data;
  return `Request failed with status ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
}

function isAbortError(error: unknown): boolean {
  const name = (error as { name?: unknown } | null)?.name;
  return name === 'AbortError' || name === 'TimeoutError';
}

// --- CSRF (Spring `csrf.spa()`): cookie XSRF-TOKEN is echoed in the X-XSRF-TOKEN header ---

const CSRF_COOKIE = 'XSRF-TOKEN';
const CSRF_HEADER = 'X-XSRF-TOKEN';
const UNSAFE_METHODS: ReadonlySet<HttpMethod> = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  for (const part of document.cookie.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) return decodeURIComponent(value.join('='));
  }
  return null;
}

let csrfRequest: Promise<unknown> | null = null;

/** Returns the CSRF token, asking the backend to issue the cookie first if there is none. */
async function getCsrfToken(): Promise<string | null> {
  const token = readCookie(CSRF_COOKIE);
  if (token) return token;

  csrfRequest ??= send('GET', '/auth/csrf', { auth: false }).finally(() => {
    csrfRequest = null;
  });
  await csrfRequest;
  return readCookie(CSRF_COOKIE);
}

// --- Access token refresh (refresh token lives in an HttpOnly cookie the browser sends itself) ---

const sessionEndedListeners = new Set<() => void>();

/** Called once the session can't be renewed (refresh returned 401). Returns an unsubscribe function. */
export function onSessionEnded(listener: () => void): () => void {
  sessionEndedListeners.add(listener);
  return () => sessionEndedListeners.delete(listener);
}

function endSession(): void {
  tokenStorage.clear();
  sessionEndedListeners.forEach((listener) => listener());
}

/** Fires when another tab logs in, refreshes or logs out (the `storage` event never fires in the same tab). */
export function onTokenChangedInOtherTab(listener: (token: string | null) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handle = (event: StorageEvent) => {
    if (event.key === TOKEN_KEY || event.key === null) listener(tokenStorage.get());
  };
  window.addEventListener('storage', handle);
  return () => window.removeEventListener('storage', handle);
}

const REFRESH_LOCK = 'turnmemo:token-refresh';

/** Runs `task` while holding a lock shared by all tabs of this origin (Web Locks API, if available). */
async function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
  return locks ? await locks.request(REFRESH_LOCK, task) : task();
}

let refreshRequest: Promise<string> | null = null;

/**
 * POST /auth/refresh without Bearer and body.
 * The backend rotates the refresh token and treats reuse of an old one as theft (it revokes every
 * session of that login). So refreshes must never overlap: calls in this tab share one request,
 * and tabs take turns through a cross-tab lock. A tab that waited for the lock first checks whether
 * another tab has already stored a new token (localStorage is shared) and then skips its own refresh.
 */
export function refreshAccessToken(staleToken: string | null = tokenStorage.get()): Promise<string> {
  refreshRequest ??= withCrossTabLock(async () => {
    const current = tokenStorage.get();
    if (current && current !== staleToken) return current;

    const { token } = await send<{ token: string }>('POST', '/auth/refresh', { auth: false });
    tokenStorage.set(token);
    return token;
  })
    .catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) endSession();
      throw error;
    })
    .finally(() => {
      refreshRequest = null;
    });
  return refreshRequest;
}

/**
 * For 204 / empty responses the result is `undefined`, so use `void` as `T` for such endpoints.
 * With `auth` (default) a 401 triggers one token refresh and a single retry of the request.
 */
export async function request<T = unknown>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const tokenUsed = tokenStorage.get();
  try {
    return await send<T>(method, path, options);
  } catch (error) {
    const canRefresh = options.auth !== false && error instanceof ApiError && error.status === 401;
    if (!canRefresh) throw error;

    // Another request (or tab) may have refreshed the token while this one was in flight.
    if (tokenStorage.get() === tokenUsed) {
      try {
        await refreshAccessToken(tokenUsed);
      } catch {
        throw error;
      }
    }
    return send<T>(method, path, options);
  }
}

async function send<T>(method: HttpMethod, path: string, options: RequestOptions): Promise<T> {
  const { query, body, auth = true, headers, ...init } = options;

  const url = buildUrl(path, query);
  const finalHeaders = new Headers(headers);

  let finalBody: BodyInit | undefined;
  if (body !== undefined) {
    if (isNativeBody(body)) {
      finalBody = body; // fetch sets Content-Type itself (e.g. multipart boundary for FormData)
    } else {
      finalBody = JSON.stringify(body);
      if (!finalHeaders.has('Content-Type')) finalHeaders.set('Content-Type', 'application/json');
    }
  }

  if (auth && !finalHeaders.has('Authorization')) {
    const token = tokenStorage.get();
    if (token) finalHeaders.set('Authorization', `Bearer ${token}`);
  }

  if (UNSAFE_METHODS.has(method) && !finalHeaders.has(CSRF_HEADER)) {
    const csrfToken = await getCsrfToken();
    if (csrfToken) finalHeaders.set(CSRF_HEADER, csrfToken);
  }

  let response: Response;
  try {
    response = await fetch(url, { ...init, method, headers: finalHeaders, body: finalBody });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError({
      message: 'Network error: the server is unreachable.',
      status: 0,
      url,
      cause: error,
    });
  }

  if (!response.ok) {
    const data = await readBody(response, false).catch(() => undefined);
    throw new ApiError({
      message: getErrorMessage(data, response),
      status: response.status,
      statusText: response.statusText,
      url,
      data,
    });
  }

  try {
    return (await readBody(response, true)) as T;
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError({
      message: 'Failed to parse the response body.',
      status: response.status,
      statusText: response.statusText,
      url,
      cause: error,
    });
  }
}

export const apiClient = {
  request,
  get: <T = unknown>(path: string, options?: RequestOptionsWithoutBody) =>
    request<T>('GET', path, options),
  post: <T = unknown>(path: string, body?: unknown, options?: RequestOptionsWithoutBody) =>
    request<T>('POST', path, { ...options, body }),
  put: <T = unknown>(path: string, body?: unknown, options?: RequestOptionsWithoutBody) =>
    request<T>('PUT', path, { ...options, body }),
  patch: <T = unknown>(path: string, body?: unknown, options?: RequestOptionsWithoutBody) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T = unknown>(path: string, options?: RequestOptionsWithoutBody) =>
    request<T>('DELETE', path, options),
};
