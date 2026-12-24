import { describe, expect, it } from 'vitest';
import { progressSchema } from './readings.schemas';

const schema = progressSchema(256);

describe('progressSchema', () => {
  it.each(['1', '142', '256'])('accepts page %s of 256', (currentPage) => {
    expect(schema.parse({ currentPage })).toEqual({ currentPage: Number(currentPage) });
  });

  it.each(['', '0', '-1', '257', '1.5', 'abc'])('refuses "%s"', (currentPage) => {
    const result = schema.safeParse({ currentPage });

    expect(result.error?.issues[0]?.message).toBe(
      'Informe uma página válida entre 1 e 256 para esta edição.',
    );
  });
});
