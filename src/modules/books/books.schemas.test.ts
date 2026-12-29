import { describe, expect, it } from 'vitest';
import { manualBookSchema } from './books.schemas';

describe('the cover of a book', () => {
  const book = { title: 'Iracema', author: 'José de Alencar', numberOfPages: '128', coverUrl: '' };
  const file = (type: string, size = 4) => new File([new Uint8Array(size)], 'capa', { type });
  const messageFor = (cover: File) =>
    manualBookSchema.safeParse({ ...book, cover }).error?.issues[0]?.message;

  it('is optional: the empty file that browsers send means that there is none', () => {
    const empty = new File([], '', { type: 'application/octet-stream' });

    expect(manualBookSchema.parse({ ...book, cover: empty })).toMatchObject({
      cover: null,
      coverUrl: null,
    });
  });

  it('accepts JPEG, PNG and WebP images', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      expect(messageFor(file(type))).toBeUndefined();
    }
    expect(messageFor(file('image/heic'))).toBe('Escolha uma imagem JPEG, PNG ou WebP.');
    expect(messageFor(file('application/pdf'))).toBe('Escolha uma imagem JPEG, PNG ou WebP.');
  });

  it('has at most 10 MB', () => {
    const limit = 10 * 1024 * 1024;

    expect(messageFor(file('image/png', limit))).toBeUndefined();
    expect(messageFor(file('image/png', limit + 1))).toBe('Escolha uma imagem de até 10 MB.');
  });
});
