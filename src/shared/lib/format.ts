const ONE_MINUTE = 60_000;

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** Short Brazilian date, such as "12 out. 2026", or "Agora" for what has just happened. */
export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Date.now() - date.getTime() < ONE_MINUTE) return 'Agora';

  return dateFormat
    .formatToParts(date)
    .filter(({ type }) => type !== 'literal')
    .map(({ value }) => value)
    .join(' ');
}

export function toPercent(fraction: number): number {
  return Math.round(fraction * 100);
}

/** "1 bloqueado", "2 bloqueados". */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
