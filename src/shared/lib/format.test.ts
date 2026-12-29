import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatDate, pluralize, toPercent } from './format';

describe('formatDate', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-10-12T15:00:00.000Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes a short Brazilian date', () => {
    expect(formatDate('2026-03-05T15:00:00.000Z')).toBe('5 mar. 2026');
  });

  it('says "Agora" only during the first minute', () => {
    expect(formatDate('2026-10-12T14:59:01.000Z')).toBe('Agora');
    expect(formatDate('2026-10-12T14:59:00.000Z')).toBe('12 out. 2026');
  });
});

describe('toPercent', () => {
  it('rounds to the nearest whole number', () => {
    expect([0, 0.004, 0.005, 0.554, 1].map(toPercent)).toEqual([0, 0, 1, 55, 100]);
  });
});

describe('pluralize', () => {
  it('uses the singular only for one', () => {
    expect([0, 1, 2].map((count) => pluralize(count, 'livro', 'livros'))).toEqual([
      '0 livros',
      '1 livro',
      '2 livros',
    ]);
  });
});
