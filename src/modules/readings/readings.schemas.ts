import { z } from 'zod';

/** Page of an edition. An empty field counts as zero, so it falls in the same message. */
export function pageOf(numberOfPages: number, message: string) {
  return z.coerce.number(message).int(message).min(1, message).max(numberOfPages, message);
}

export const progressSchema = (numberOfPages: number) =>
  z.object({
    currentPage: pageOf(
      numberOfPages,
      `Informe uma página válida entre 1 e ${numberOfPages} para esta edição.`,
    ),
  });
