const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

type Query = Record<string, string | number | boolean>;

interface RequestOptions {
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
}

interface ErrorResponse {
  error: { code: string; message: string; fields?: Record<string, string> };
}

/** Every failed request, with a message that can be shown to the reader. */
export class ApiError extends Error {
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.fields = fields;
  }
}

let csrfToken: string | null = null;
let onSessionExpired: () => void = () => undefined;

/** Kept only in memory: a page from another site has no way to read it. */
export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

async function send<Result>(
  method: string,
  path: string,
  { body, query, signal }: RequestOptions = {},
): Promise<Result> {
  const headers = new Headers({ Accept: 'application/json' });
  const isFile = body instanceof Blob;
  if (body !== undefined) headers.set('Content-Type', isFile ? body.type : 'application/json');
  if (csrfToken && method !== 'GET') headers.set('X-CSRF-Token', csrfToken);

  const response = await connect(buildUrl(path, query), {
    method,
    headers,
    signal,
    body: isFile ? body : JSON.stringify(body),
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await readError(response);
    if (error.code === 'UNAUTHENTICATED') onSessionExpired();
    throw error;
  }

  return (response.status === 204 ? undefined : await response.json()) as Result;
}

function buildUrl(path: string, query: Query = {}): string {
  const params = new URLSearchParams(
    Object.entries(query).map(([name, value]) => [name, String(value)]),
  ).toString();

  return `${BASE_URL}${path}${params && `?${params}`}`;
}

async function connect(url: string, options: RequestInit): Promise<Response> {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new ApiError(
      'NETWORK_ERROR',
      'Não foi possível falar com o servidor. Confira sua conexão e tente novamente.',
    );
  }
}

async function readError(response: Response): Promise<ApiError> {
  try {
    const { error } = (await response.json()) as ErrorResponse;
    return new ApiError(error.code, error.message, error.fields);
  } catch {
    // Something between the browser and the API answered in another format.
    return new ApiError('UNKNOWN_ERROR', 'Algo deu errado. Tente novamente em instantes.');
  }
}

export const http = {
  get: <Result>(path: string, options?: Omit<RequestOptions, 'body'>) =>
    send<Result>('GET', path, options),
  post: <Result>(path: string, body?: unknown) => send<Result>('POST', path, { body }),
  patch: <Result>(path: string, body: unknown) => send<Result>('PATCH', path, { body }),
  delete: (path: string) => send<void>('DELETE', path),
  /** Keeps a connection open, so that the server can speak whenever it has something to say. */
  listen: (path: string) => new EventSource(buildUrl(path), { withCredentials: true }),
};

/** Text for any failure, including the ones that did not come from the API. */
export const messageOf = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente em instantes.';
