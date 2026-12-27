import { z } from 'zod';
import { accountEmail, accountName, newPassword } from '@/modules/auth/auth.schemas';
import { bookTitle, numberOfPages } from '@/modules/books/books.schemas';
import { commentText } from '@/modules/comments/comments.schemas';

const isBlank = (value: unknown) => typeof value === 'string' && value.trim() === '';

/** Fields left empty mean that the information is not known. */
const optional = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess((value) => (isBlank(value) ? null : value), schema.nullable());

export const bookSchema = z.object({
  title: bookTitle,
  author: optional(z.string().trim()),
  suggestedNumberOfPages: optional(numberOfPages),
  coverUrl: optional(z.string().trim()),
  openLibraryId: optional(z.string().trim()),
});

const userType = z.enum(['admin', 'reader']);

export const newUserSchema = z.object({
  name: accountName,
  email: accountEmail,
  password: newPassword,
  type: userType,
});

/** Without a new password, the current one stays. The type of the demo account never changes. */
export const userChangesSchema = newUserSchema.extend({
  password: z.preprocess((value) => (value === '' ? undefined : value), newPassword.optional()),
  type: userType.optional(),
});

const PAGE_MESSAGE = 'Informe uma página a partir de 1.';

/** The API knows the edition of the reader and checks whether it has this page. */
export const commentChangesSchema = z.object({
  page: z.coerce.number(PAGE_MESSAGE).int(PAGE_MESSAGE).min(1, PAGE_MESSAGE),
  text: commentText,
});

export const newCommentSchema = z.object({
  readingId: z.coerce.number().min(1, 'Escolha em qual estante o comentário entra.'),
  ...commentChangesSchema.shape,
});
