import { Button } from '@/shared/components/button';
import type { BookResult } from '../books.api';
import { BookCover } from './book-cover';

interface BookResultCardProps {
  book: BookResult;
  onAdd: () => void;
}

export function BookResultCard({ book, onAdd }: BookResultCardProps) {
  const { title, author, coverUrl, suggestedNumberOfPages } = book;

  return (
    <article className="flex flex-wrap items-center justify-end gap-4 rounded-md border border-outline-variant bg-surface p-4">
      {/* On very narrow phones, the button goes to the next line instead of squeezing the title. */}
      <div className="flex flex-1 basis-48 items-center gap-4">
        <BookCover coverUrl={coverUrl} className="h-20 w-14" />
        <div className="min-w-0">
          <h3 className="font-display text-title-md wrap-break-word">{title}</h3>
          <p className="text-body-md text-on-surface-muted">{author ?? 'Autor não informado'}</p>
          <p className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            {suggestedNumberOfPages
              ? `Edição padrão: ${suggestedNumberOfPages} págs.`
              : 'Total de páginas não informado'}
          </p>
        </div>
      </div>
      <Button
        variant="secondary"
        size="small"
        onClick={onAdd}
        aria-label={`Adicionar ${title}`}
        className="shrink-0"
      >
        Adicionar
      </Button>
    </article>
  );
}
