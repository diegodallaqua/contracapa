import { Link } from 'react-router';
import { BookCover } from '@/modules/books/components/book-cover';
import type { Reading } from '../readings.api';
import { ProgressBar } from './progress-bar';
import { UpdateProgressButton } from './update-progress-button';

interface ReadingCardProps {
  reading: Reading;
  wasSaved: boolean;
  onUpdateProgress: () => void;
}

/** A book standing on the shelf. All of it opens the discussions, except for the button. */
export function ReadingCard({ reading, wasSaved, onUpdateProgress }: ReadingCardProps) {
  const { id, book, currentPage, numberOfPages } = reading;

  return (
    <article className="group relative flex flex-col">
      <BookCover
        coverUrl={book.coverUrl}
        title={book.title}
        className="aspect-2/3 w-full rounded-b-none transition-transform duration-220 group-has-[a:focus-visible]:-translate-y-1.5 group-has-[a:hover]:-translate-y-1.5"
      />
      <div className="shelf-board" />
      <h2 className="mt-4 font-display text-title-md text-balance wrap-break-word">{book.title}</h2>
      <p className="text-body-md text-on-surface-muted">{book.author}</p>
      <Link
        to={`/estante/${id}`}
        viewTransition
        aria-label={`Abrir discussões de ${book.title}`}
        className="mb-auto inline-flex min-h-11 items-center self-start text-label-md text-primary after:absolute after:inset-0 hover:underline"
      >
        Abrir discussões
      </Link>
      <ProgressBar
        label={`Progresso em ${book.title}`}
        pageLabel="Pág."
        currentPage={currentPage}
        numberOfPages={numberOfPages}
        className="mt-1 mb-3"
      />
      <UpdateProgressButton
        variant="secondary"
        size="small"
        wasSaved={wasSaved}
        onClick={onUpdateProgress}
        aria-label={`Atualizar progresso em ${book.title}`}
      />
    </article>
  );
}
