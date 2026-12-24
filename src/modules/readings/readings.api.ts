import { http } from '@/shared/api/http-client';

export interface Reading {
  id: number;
  numberOfPages: number;
  currentPage: number;
  updatedAt: string;
  book: { id: number; title: string; author: string | null; coverUrl: string | null };
}

export const listReadings = (signal: AbortSignal) => http.get<Reading[]>('/readings', { signal });

export const getReading = (id: number, signal: AbortSignal) =>
  http.get<Reading>(`/readings/${id}`, { signal });

export const createReading = (reading: { bookId: number; numberOfPages: number }) =>
  http.post<Reading>('/readings', reading);

export const updateProgress = (id: number, currentPage: number) =>
  http.patch<Reading>(`/readings/${id}`, { currentPage });
