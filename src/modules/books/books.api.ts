import { http } from '@/shared/api/http-client';

interface BookData {
  title: string;
  author: string | null;
  coverUrl: string | null;
  suggestedNumberOfPages: number | null;
}

export interface CatalogBook extends BookData {
  id: number;
  openLibraryId: string | null;
}

/** Work of the Open Library that nobody has added to the local catalog yet. */
export interface OpenLibraryBook extends BookData {
  id: null;
  openLibraryId: string;
}

export type BookResult = CatalogBook | OpenLibraryBook;

export const searchCatalog = (search: string, signal: AbortSignal) =>
  http.get<CatalogBook[]>('/books', { query: { search }, signal });

export const searchOpenLibrary = (search: string, signal: AbortSignal) =>
  http.get<BookResult[]>('/books/open-library', { query: { search }, signal });

interface ChosenCover {
  cover: File | null;
  coverUrl: string | null;
}

/** Uploads the chosen image, if there is one, and returns the address that the book must keep. */
export async function saveCover({ cover, coverUrl }: ChosenCover): Promise<string | null> {
  if (!cover) return coverUrl;
  const uploaded = await http.post<{ coverUrl: string }>('/books/covers', cover);
  return uploaded.coverUrl;
}

interface NewBook {
  title: string;
  author: string;
  numberOfPages: number;
  coverUrl: string | null;
}

export const createBook = (book: NewBook) => http.post<CatalogBook>('/books', book);

export const importBook = (openLibraryId: string) =>
  http.post<CatalogBook>('/books/open-library', { openLibraryId });
