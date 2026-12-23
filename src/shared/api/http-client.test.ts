import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, http, messageOf, setCsrfToken, setSessionExpiredHandler } from './http-client';

const fetchMock = vi.fn<typeof fetch>();

function respond(status: number, body?: unknown) {
  const text = body === undefined ? null : JSON.stringify(body);
  fetchMock.mockImplementation(() => Promise.resolve(new Response(text, { status })));
}

/** Last request sent, in a shape that is easy to check. */
function lastRequest() {
  const [url, options] = fetchMock.mock.lastCall ?? [];
  return { url, ...options, headers: Object.fromEntries(new Headers(options?.headers)) };
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  setCsrfToken(null);
  setSessionExpiredHandler(() => undefined);
});

describe('requests', () => {
  it('sends the query, the cookie and returns the data', async () => {
    respond(200, [{ id: 1 }]);

    await expect(http.get('/books', { query: { search: 'Brás & Cia' } })).resolves.toEqual([
      { id: 1 },
    ]);
    expect(lastRequest()).toMatchObject({
      url: '/api/books?search=Br%C3%A1s+%26+Cia',
      method: 'GET',
      credentials: 'include',
    });
  });

  it('sends the CSRF token only when something is written', async () => {
    setCsrfToken('token');
    respond(200, {});

    await http.get('/books');
    expect(lastRequest().headers).not.toHaveProperty('x-csrf-token');

    await http.post('/books', { title: 'Iracema' });
    expect(lastRequest()).toMatchObject({
      method: 'POST',
      body: '{"title":"Iracema"}',
      headers: { 'content-type': 'application/json', 'x-csrf-token': 'token' },
    });
  });

  it('accepts answers without content', async () => {
    respond(204);

    await expect(http.delete('/comments/1')).resolves.toBeUndefined();
  });
});

describe('failures', () => {
  it('brings the message and the fields of the API', async () => {
    const error = { code: 'VALIDATION_ERROR', message: 'Confira.', fields: { page: 'Inválida.' } };
    respond(400, { error });

    await expect(http.post('/books')).rejects.toMatchObject(error);
  });

  it('warns when the session has expired', async () => {
    const onExpired = vi.fn();
    setSessionExpiredHandler(onExpired);
    respond(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Senha incorreta.' } });
    await expect(http.post('/auth/login')).rejects.toBeInstanceOf(ApiError);
    expect(onExpired).not.toHaveBeenCalled();

    respond(401, { error: { code: 'UNAUTHENTICATED', message: 'Entre para continuar.' } });
    await expect(http.get('/readings')).rejects.toBeInstanceOf(ApiError);
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('explains when the server cannot be reached', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(http.get('/books')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });

  it('explains answers that did not come from the API', async () => {
    fetchMock.mockResolvedValueOnce(new Response('<h1>Bad Gateway</h1>', { status: 502 }));

    await expect(http.get('/books')).rejects.toMatchObject({ code: 'UNKNOWN_ERROR' });
  });
});

describe('messageOf', () => {
  it('never shows internal details to the reader', () => {
    expect(messageOf(new ApiError('ANY', 'Livro não encontrado.'))).toBe('Livro não encontrado.');
    expect(messageOf(new TypeError('x is undefined'))).toMatch(/^Algo deu errado/);
  });
});
