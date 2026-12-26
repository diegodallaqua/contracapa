import { z } from 'zod';

const MAX_NUMBER_OF_PAGES = 50_000;
const PAGES_MESSAGE = `Informe o total de páginas, entre 1 e ${MAX_NUMBER_OF_PAGES}.`;

export const numberOfPages = z.coerce
  .number(PAGES_MESSAGE)
  .int(PAGES_MESSAGE)
  .min(1, PAGES_MESSAGE)
  .max(MAX_NUMBER_OF_PAGES, PAGES_MESSAGE);

export const bookTitle = z.string().trim().min(1, 'Informe o título do livro.');

export const editionSchema = z.object({ numberOfPages });

export const manualBookSchema = z.object({
  title: bookTitle,
  author: z.string().trim().min(1, 'Informe o autor do livro.'),
  numberOfPages,
});
