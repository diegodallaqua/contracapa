import { z } from 'zod';
import { pageOf } from '@/modules/readings/readings.schemas';

export const MAX_COMMENT_LENGTH = 2_000;

export const commentText = z
  .string()
  .trim()
  .min(1, 'Escreva seu comentário antes de publicar.')
  .max(MAX_COMMENT_LENGTH, `Use no máximo ${MAX_COMMENT_LENGTH} caracteres.`);

export const commentSchema = (numberOfPages: number) =>
  z.object({
    page: pageOf(numberOfPages, `Informe uma página válida entre 1 e ${numberOfPages}.`),
    text: commentText,
  });
