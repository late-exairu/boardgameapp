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

function getErrorMessage(data: unknown, response: Response): string {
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

/** For 204 / empty responses the result is `undefined`, so use `void` as `T` for such endpoints. */
export async function request<T = unknown>(
  method: HttpMethod,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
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
