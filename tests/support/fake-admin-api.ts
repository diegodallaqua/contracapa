import { http, HttpResponse } from 'msw';
import type { BookReview, ModeratedComment } from '@/modules/admin/admin.api';
import type { User } from '@/modules/auth/auth.api';
import type { CatalogBook } from '@/modules/books/books.api';
import { domCasmurro, iracema, reader } from './fake-api';

export const admin: User = { ...reader, id: 9, name: 'Rita Prado', type: 'admin' };

const PAGE_SIZE = 20;
const reading = { id: 10, readerName: 'Ana Souza', bookTitle: 'Dom Casmurro', numberOfPages: 200 };

const createComment = (id: number, text: string, reportCount = 0): ModeratedComment => ({
  id,
  reading,
  page: 50,
  position: 0.245,
  text,
  createdAt: '2026-10-12T12:00:00.000Z',
  reportCount,
});

/** Routes that every list of the panel has, over a list kept in memory. */
function createCrud<Item extends { id: number }>(path: string, items: Item[], defaults: Item) {
  const nextId = () => Math.max(0, ...items.map(({ id }) => id)) + 1;
  const indexOf = (id: unknown) => items.findIndex((item) => item.id === Number(id));

  return [
    http.get(path, ({ request }) => {
      const query = new URL(request.url).searchParams;
      const search = (query.get('search') ?? '').toLowerCase();
      const page = Number(query.get('page'));
      const found = items.filter(
        (item) =>
          JSON.stringify(item).toLowerCase().includes(search) &&
          (query.get('reported') !== 'true' || !JSON.stringify(item).includes('"reportCount":0')),
      );

      return HttpResponse.json({
        items: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
        total: found.length,
        page,
        pageSize: PAGE_SIZE,
      });
    }),
    http.post<never, Partial<Item>>(path, async ({ request }) => {
      const item = { ...defaults, ...(await request.json()), id: nextId() };
      items.push(item);
      return HttpResponse.json(item, { status: 201 });
    }),
    http.patch<{ id: string }, Partial<Item>>(`${path}/:id`, async ({ params, request }) => {
      const item = { ...(items[indexOf(params.id)] ?? defaults), ...(await request.json()) };
      items[indexOf(params.id)] = item;
      return HttpResponse.json(item);
    }),
    http.delete(`${path}/:id`, ({ params }) => {
      items.splice(indexOf(params.id), 1);
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}

export function createFakeAdminApi() {
  const books: CatalogBook[] = [domCasmurro, iracema];
  const users: User[] = [admin, reader];
  const comments = [createComment(1, 'Sem problemas.'), createComment(2, 'Conta o final!', 2)];
  /** The same for every book. */
  const review: BookReview = {
    status: 'ready',
    text: 'Um marido conta a própria história.',
    llmModel: 'modelo-de-teste',
  };

  return {
    books,
    users,
    comments,
    review,
    handlers: [
      ...createCrud('/api/admin/books', books, iracema),
      http.get('/api/admin/books/:id/review', () => HttpResponse.json(review)),
      http.post('/api/admin/books/:id/review', () => {
        Object.assign(review, { status: 'pending', text: null, llmModel: null });
        return new HttpResponse(null, { status: 204 });
      }),
      http.delete('/api/admin/books/:id/review', () => {
        review.status = 'hidden';
        return new HttpResponse(null, { status: 204 });
      }),
      ...createCrud('/api/admin/users', users, reader),
      ...createCrud('/api/admin/comments', comments, createComment(0, '')),
      http.delete('/api/admin/comments/:id/reports', ({ params }) => {
        const reported = comments.find(({ id }) => id === Number(params.id));
        if (reported) reported.reportCount = 0;
        return new HttpResponse(null, { status: 204 });
      }),
      http.get('/api/admin/readings', () => HttpResponse.json([reading])),
    ],
  };
}
