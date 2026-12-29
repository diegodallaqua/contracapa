import { describe, expect, it } from 'vitest';
import { bookSchema, newCommentSchema, userChangesSchema } from './admin.schemas';

describe('bookSchema', () => {
  const book = {
    title: ' Iracema ',
    author: '',
    suggestedNumberOfPages: '',
    coverUrl: '',
    openLibraryId: '',
  };

  it('turns empty fields into unknown data', () => {
    expect(bookSchema.parse(book)).toEqual({
      title: 'Iracema',
      author: null,
      suggestedNumberOfPages: null,
      cover: null,
      coverUrl: null,
      openLibraryId: null,
    });
  });

  it('still checks what was filled in', () => {
    expect(bookSchema.parse({ ...book, suggestedNumberOfPages: '128' })).toMatchObject({
      suggestedNumberOfPages: 128,
    });
    expect(bookSchema.safeParse({ ...book, suggestedNumberOfPages: '0' }).success).toBe(false);
    expect(bookSchema.safeParse({ ...book, title: ' ' }).success).toBe(false);
  });
});

describe('userChangesSchema', () => {
  const changes = { name: 'Ana', email: 'ana@example.com' };

  it('ignores an empty password and refuses a short one', () => {
    expect(userChangesSchema.parse({ ...changes, password: '' })).toEqual(changes);
    expect(userChangesSchema.safeParse({ ...changes, password: 'curta' }).success).toBe(false);
  });
});

describe('newCommentSchema', () => {
  it('needs a reading before anything else', () => {
    const result = newCommentSchema.safeParse({ readingId: '', page: '', text: '' });

    expect(result.error?.issues[0]?.path).toEqual(['readingId']);
  });
});
