import type { Credentials, User } from '@/modules/auth/auth.api';
import type { CatalogBook } from '@/modules/books/books.api';
import type { CommentInput } from '@/modules/comments/comments.api';
import { http } from '@/shared/api/http-client';

export interface ListQuery {
  search: string;
  page: number;
}

export interface Paginated<Item> {
  items: Item[];
  total: number;
  page: number;
  pageSize: number;
}

/** Shelf entry, which is what a comment belongs to. */
export interface ReadingOption {
  id: number;
  readerName: string;
  bookTitle: string;
  numberOfPages: number;
}

export interface ModeratedComment {
  id: number;
  reading: ReadingOption;
  page: number;
  position: number;
  text: string;
  createdAt: string;
  reportCount: number;
}

/** What an LLM wrote about a book. Readers only see the ones that are ready. */
export interface BookReview {
  status: 'pending' | 'ready' | 'unavailable' | 'hidden';
  text: string | null;
  llmModel: string | null;
}

type BookInput = Omit<CatalogBook, 'id'>;
type NewUser = Credentials & Pick<User, 'name' | 'type'>;

export const listBooks = (query: ListQuery, signal: AbortSignal) =>
  http.get<Paginated<CatalogBook>>('/admin/books', { query: { ...query }, signal });

export const createBook = (book: BookInput) => http.post<CatalogBook>('/admin/books', book);

export const updateBook = (id: number, book: BookInput) =>
  http.patch<CatalogBook>(`/admin/books/${id}`, book);

export const deleteBook = (id: number) => http.delete(`/admin/books/${id}`);

export const getReview = (bookId: number, signal: AbortSignal) =>
  http.get<BookReview>(`/admin/books/${bookId}/review`, { signal });

export const rewriteReview = (bookId: number) => http.post<void>(`/admin/books/${bookId}/review`);

export const hideReview = (bookId: number) => http.delete(`/admin/books/${bookId}/review`);

export const listUsers = (query: ListQuery, signal: AbortSignal) =>
  http.get<Paginated<User>>('/admin/users', { query: { ...query }, signal });

export const createUser = (user: NewUser) => http.post<User>('/admin/users', user);

export const updateUser = (id: number, changes: Partial<NewUser>) =>
  http.patch<User>(`/admin/users/${id}`, changes);

export const deleteUser = (id: number) => http.delete(`/admin/users/${id}`);

export const listComments = (query: ListQuery & { reported: boolean }, signal: AbortSignal) =>
  http.get<Paginated<ModeratedComment>>('/admin/comments', { query: { ...query }, signal });

export const createComment = (comment: CommentInput & { readingId: number }) =>
  http.post<void>('/admin/comments', comment);

export const updateComment = (id: number, comment: CommentInput) =>
  http.patch<void>(`/admin/comments/${id}`, comment);

export const deleteComment = (id: number) => http.delete(`/admin/comments/${id}`);

export const dismissReports = (commentId: number) =>
  http.delete(`/admin/comments/${commentId}/reports`);

export const searchReadings = (search: string, signal: AbortSignal) =>
  http.get<ReadingOption[]>('/admin/readings', { query: { search }, signal });
