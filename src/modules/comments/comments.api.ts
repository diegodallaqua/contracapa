import { http } from '@/shared/api/http-client';

export interface Comment {
  id: number;
  authorName: string;
  isOwn: boolean;
  page: number;
  /** Place in the book, from 0 to 1. Unlike the page, it is comparable between editions. */
  position: number;
  text: string;
  createdAt: string;
}

export interface Discussion {
  /** What an LLM wrote about the book, without spoilers. Null while there is nothing to show. */
  review: { text: string } | null;
  comments: Comment[];
  lockedCount: number;
}

export interface CommentInput {
  page: number;
  text: string;
}

export const getDiscussion = (readingId: number, signal: AbortSignal) =>
  http.get<Discussion>(`/readings/${readingId}/comments`, { signal });

export const followDiscussion = (readingId: number) =>
  http.listen(`/readings/${readingId}/comments/events`);

export const publishComment = (readingId: number, comment: CommentInput) =>
  http.post<Comment>(`/readings/${readingId}/comments`, comment);

export const updateComment = (id: number, comment: CommentInput) =>
  http.patch<Comment>(`/comments/${id}`, comment);

export const deleteComment = (id: number) => http.delete(`/comments/${id}`);

export const reportComment = (id: number) => http.post<void>(`/comments/${id}/reports`);
