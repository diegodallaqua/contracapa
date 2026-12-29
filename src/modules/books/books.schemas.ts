import { z } from 'zod';

const MAX_NUMBER_OF_PAGES = 50_000;
const PAGES_MESSAGE = `Informe o total de páginas, entre 1 e ${MAX_NUMBER_OF_PAGES}.`;

export const numberOfPages = z.coerce
  .number(PAGES_MESSAGE)
  .int(PAGES_MESSAGE)
  .min(1, PAGES_MESSAGE)
  .max(MAX_NUMBER_OF_PAGES, PAGES_MESSAGE);

export const bookTitle = z.string().trim().min(1, 'Informe o título do livro.');

export const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_COVER_SIZE = 10 * 1024 * 1024;

/** The chosen image, or the address of the cover that the book already has. */
export const coverFields = {
  // Without a choice, browsers send an empty file.
  cover: z.preprocess(
    (file) => (file instanceof File && file.size > 0 ? file : null),
    z
      .file()
      .mime(COVER_TYPES, 'Escolha uma imagem JPEG, PNG ou WebP.')
      .max(MAX_COVER_SIZE, 'Escolha uma imagem de até 10 MB.')
      .nullable(),
  ),
  coverUrl: z.string().transform((address) => address || null),
};

export const editionSchema = z.object({ numberOfPages });

export const manualBookSchema = z.object({
  title: bookTitle,
  author: z.string().trim().min(1, 'Informe o autor do livro.'),
  numberOfPages,
  ...coverFields,
});
