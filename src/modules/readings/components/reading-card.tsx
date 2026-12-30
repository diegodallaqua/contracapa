import { Link } from 'react-router';
import { BookCover } from '@/modules/books/components/book-cover';
import { Button } from '@/shared/components/button';
import type { Reading } from '../readings.api';
import { ProgressBar } from './progress-bar';

interface ReadingCardProps {
  reading: Reading;
  onUpdateProgress: () => void;
}

export function ReadingCard({ reading, onUpdateProgress }: ReadingCardProps) {
  const { id, book, currentPage, numberOfPages } = reading;

  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-md border border-outline-variant bg-surface p-6">
      <div className="flex gap-4">
        <BookCover coverUrl={book.coverUrl} className="h-28 w-20" />
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          <div>
            <h2 className="font-display text-headline-md text-balance wrap-break-word">
              {book.title}
            </h2>
            <p className="text-body-md text-on-surface-muted">{book.author}</p>
          </div>
          <ProgressBar
            label={`Progresso em ${book.title}`}
            pageLabel="Pág."
            currentPage={currentPage}
            numberOfPages={numberOfPages}
          />
        </div>
      </div>
      <footer className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2">
        <Link
          to={`/estante/${id}`}
          viewTransition
          aria-label={`Abrir discussões de ${book.title}`}
          className="inline-flex min-h-11 items-center text-label-lg text-primary hover:underline lg:text-label-md"
        >
          Abrir discussões
        </Link>
        <Button
          onClick={onUpdateProgress}
          aria-label={`Atualizar progresso em ${book.title}`}
          className="lg:text-label-md"
        >
          Atualizar progresso
        </Button>
      </footer>
    </article>
  );
}
