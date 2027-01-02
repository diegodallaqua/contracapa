import { http, HttpResponse } from 'msw';
import type { Credentials, User } from '@/modules/auth/auth.api';
import type { CatalogBook, OpenLibraryBook } from '@/modules/books/books.api';
import type { Comment, CommentInput, Discussion } from '@/modules/comments/comments.api';
import type { Reading } from '@/modules/readings/readings.api';

export const PASSWORD = 'uma senha boa';
export const UPLOADED_COVER = 'https://capas.example.com/covers/1.webp';
const CSRF_TOKEN = 'csrf-token';

interface StoredComment extends Comment {
  isReported?: boolean;
}

/** Everything the fake API knows. Tests change it before opening a screen. */
interface Club {
  /** Who is signed in. */
  user: User | null;
  books: CatalogBook[];
  openLibrary: OpenLibraryBook[];
  readings: Reading[];
  /** Text of the LLM about the first book, when there is one. */
  review: Discussion['review'];
  /** Discussion of the first book, already in reading order. */
  comments: StoredComment[];
}

export const reader: User = {
  id: 1,
  name: 'Ana Souza',
  email: 'ana@example.com',
  type: 'reader',
  createdAt: '2026-10-01T12:00:00.000Z',
};

export const domCasmurro: CatalogBook = {
  id: 1,
  openLibraryId: 'OL1W',
  title: 'Dom Casmurro',
  author: 'Machado de Assis',
  coverUrl: '/covers/dom-casmurro.webp',
  suggestedNumberOfPages: 256,
};

export const iracema: CatalogBook = {
  id: 2,
  openLibraryId: null,
  title: 'Iracema',
  author: 'José de Alencar',
  coverUrl: null,
  suggestedNumberOfPages: 128,
};

export const comment = (
  page: number,
  text: string,
  other: Partial<StoredComment> = {},
): StoredComment => ({
  id: 100 + page,
  authorName: `Leitor da página ${page}`,
  isOwn: false,
  page,
  position: positionOf(page, 200),
  text,
  createdAt: '2026-10-12T12:00:00.000Z',
  ...other,
});

const createClub = (): Club => ({
  user: reader,
  books: [domCasmurro, iracema],
  openLibrary: [{ ...iracema, id: null, openLibraryId: 'OL3W', title: 'Senhora' }],
  readings: [createReading(domCasmurro, 200, 100)],
  review: null,
  comments: [
    comment(50, 'Bentinho exagera.'),
    comment(100, 'Exatamente na página em que estou.'),
    comment(101, 'Segredo da página seguinte.'),
  ],
});

export const club = {} as Club;

export function resetClub(): void {
  Object.assign(club, createClub());
}

function positionOf(page: number, numberOfPages: number): number {
  return (page - 1) / numberOfPages;
}

function createReading(book: CatalogBook, numberOfPages: number, currentPage = 1): Reading {
  return {
    id: book.id * 10,
    numberOfPages,
    currentPage,
    updatedAt: '2026-10-12T12:00:00.000Z',
    book,
  };
}

export function apiError(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
) {
  return HttpResponse.json({ error: { code, message, fields } }, { status });
}

function openSession(user: User, status = 200) {
  club.user = user;
  return HttpResponse.json({ user, csrfToken: CSRF_TOKEN }, { status });
}

const findReading = (id: unknown) => club.readings.find((reading) => reading.id === Number(id));
const findComment = (id: unknown) => club.comments.find((item) => item.id === Number(id));
const notFound = () => apiError(404, 'NOT_FOUND', 'Este livro não está na sua estante.');
const matches = (text: string, search: string | null) =>
  text.toLowerCase().includes((search ?? '').toLowerCase());

export const handlers = [
  /** Same protection of the real API. Without a problem, the next handlers answer. */
  http.all('/api/*', ({ request }) => {
    const needsSession = !new URL(request.url).pathname.startsWith('/api/auth/');
    const hasToken = request.headers.get('X-CSRF-Token') === CSRF_TOKEN;

    if (needsSession && !club.user) {
      return apiError(401, 'UNAUTHENTICATED', 'Entre para continuar.');
    }
    if (needsSession && request.method !== 'GET' && !hasToken) {
      return apiError(403, 'INVALID_CSRF_TOKEN', 'Recarregue a página e tente de novo.');
    }
    return undefined;
  }),

  http.get('/api/auth/session', () =>
    HttpResponse.json({ user: club.user, csrfToken: club.user && CSRF_TOKEN }),
  ),
  http.post<never, Credentials & { name: string }>('/api/auth/register', async ({ request }) => {
    const { name, email } = await request.json();
    club.readings = [];
    return openSession({ ...reader, name, email }, 201);
  }),
  http.post<never, Credentials>('/api/auth/login', async ({ request }) => {
    const { password } = await request.json();
    if (password === PASSWORD) return openSession(reader);
    return apiError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos.');
  }),
  http.post('/api/auth/demo', () => openSession({ ...reader, name: 'Clara Mendes', type: 'demo' })),
  http.post('/api/auth/logout', () => {
    club.user = null;
    return new HttpResponse(null, { status: 204 });
  }),
  http.delete('/api/users/me', () => {
    club.user = null;
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/books', ({ request }) => {
    const search = new URL(request.url).searchParams.get('search');
    return HttpResponse.json(club.books.filter(({ title }) => matches(title, search)));
  }),
  http.post<never, Omit<CatalogBook, 'id'> & { numberOfPages: number }>(
    '/api/books',
    async ({ request }) => {
      const { numberOfPages, ...data } = await request.json();
      const book = { ...iracema, ...data, id: 3, suggestedNumberOfPages: numberOfPages };
      club.books.push(book);
      return HttpResponse.json(book, { status: 201 });
    },
  ),
  http.post('/api/books/covers', ({ request }) =>
    request.headers.get('Content-Type')?.startsWith('image/')
      ? HttpResponse.json({ coverUrl: UPLOADED_COVER }, { status: 201 })
      : apiError(400, 'INVALID_COVER', 'Não conseguimos ler esta imagem.'),
  ),
  http.get('/api/books/open-library', ({ request }) => {
    const search = new URL(request.url).searchParams.get('search');
    return HttpResponse.json(club.openLibrary.filter(({ title }) => matches(title, search)));
  }),
  http.post<never, { openLibraryId: string }>('/api/books/open-library', async ({ request }) => {
    const { openLibraryId } = await request.json();
    const found = club.openLibrary.find((book) => book.openLibraryId === openLibraryId);
    if (!found) return notFound();

    const book = { ...found, id: 4 };
    club.books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.get('/api/readings', () => HttpResponse.json(club.readings)),
  http.post<never, { bookId: number; numberOfPages: number }>(
    '/api/readings',
    async ({ request }) => {
      const { bookId, numberOfPages } = await request.json();
      const book = club.books.find(({ id }) => id === bookId);
      if (!book) return notFound();
      if (club.readings.some((reading) => reading.book.id === bookId)) {
        return apiError(409, 'BOOK_ALREADY_ON_SHELF', 'Este livro já está na sua estante.');
      }

      const reading = createReading(book, numberOfPages);
      club.readings.push(reading);
      return HttpResponse.json(reading, { status: 201 });
    },
  ),
  http.get('/api/readings/:id', ({ params }) => {
    const reading = findReading(params.id);
    return reading ? HttpResponse.json(reading) : notFound();
  }),
  http.patch<{ id: string }, { currentPage: number }>(
    '/api/readings/:id',
    async ({ params, request }) => {
      const reading = findReading(params.id);
      if (!reading) return notFound();

      Object.assign(reading, await request.json());
      return HttpResponse.json(reading);
    },
  ),

  /** Locked comments never leave the server: only their number does. */
  http.get('/api/readings/:id/comments', ({ params }) => {
    const reading = findReading(params.id);
    if (!reading) return notFound();

    const progress = positionOf(reading.currentPage, reading.numberOfPages);
    const visible = club.comments.filter(({ isReported }) => !isReported);
    const comments = visible.filter(({ isOwn, position }) => isOwn || position <= progress);
    return HttpResponse.json({
      review: club.review,
      comments,
      lockedCount: visible.length - comments.length,
    });
  }),
  http.post<{ id: string }, CommentInput>(
    '/api/readings/:id/comments',
    async ({ params, request }) => {
      const reading = findReading(params.id);
      if (!reading || !club.user) return notFound();

      const { page, text } = await request.json();
      const published = comment(page, text, {
        id: 500 + club.comments.length,
        authorName: club.user.name,
        isOwn: true,
        createdAt: new Date().toISOString(),
      });
      club.comments.push(published);
      return HttpResponse.json(published, { status: 201 });
    },
  ),
  http.patch<{ id: string }, CommentInput>('/api/comments/:id', async ({ params, request }) => {
    const target = findComment(params.id);
    if (!target) return notFound();

    Object.assign(target, await request.json());
    return HttpResponse.json(target);
  }),
  http.delete('/api/comments/:id', ({ params }) => {
    club.comments = club.comments.filter((item) => item !== findComment(params.id));
    return new HttpResponse(null, { status: 204 });
  }),
  http.post('/api/comments/:id/reports', ({ params }) => {
    const target = findComment(params.id);
    if (!target) return notFound();

    target.isReported = true;
    return new HttpResponse(null, { status: 204 });
  }),
];
