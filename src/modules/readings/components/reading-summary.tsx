import { BookCover } from '@/modules/books/components/book-cover';
import { Bookmark } from '@/shared/components/bookmark';
import { Button } from '@/shared/components/button';
import type { Reading } from '../readings.api';
import { ProgressBar } from './progress-bar';
import { UpdateProgressButton } from './update-progress-button';

interface ReadingSummaryProps {
  reading: Reading;
  wasSaved: boolean;
  onUpdateProgress: () => void;
  onComment: () => void;
}

/** Stacked on phones, side by side on tablets and in a fixed column on the desktop. */
export function ReadingSummary({
  reading,
  wasSaved,
  onUpdateProgress,
  onComment,
}: ReadingSummaryProps) {
  const { book, currentPage, numberOfPages } = reading;

  return (
    <section
      aria-label="Meu progresso"
      className="relative rounded-lg border border-outline-variant bg-surface p-6 lg:sticky lg:top-20 lg:col-span-4"
    >
      <Bookmark />
      <div className="grid sm:grid-cols-[auto_1fr] sm:gap-x-6 lg:grid-cols-1">
        <BookCover
          coverUrl={book.coverUrl}
          title={book.title}
          className="mb-6 h-36 w-24 sm:row-span-2 sm:mb-0 sm:h-40 sm:w-28 lg:row-span-1 lg:mb-4 lg:h-48 lg:w-32"
        />
        <div className="mb-4 pr-6 lg:mb-6 lg:pr-0">
          <h1 className="font-display text-headline-lg text-balance wrap-break-word md:text-display-lg">
            {book.title}
          </h1>
          <p className="text-body-lg text-on-surface-muted">{book.author}</p>
        </div>
        <ProgressBar
          label={`Seu progresso em ${book.title}`}
          pageLabel="Meu progresso: pág."
          currentPage={currentPage}
          numberOfPages={numberOfPages}
          className="border-outline-variant pr-6 sm:self-end lg:self-auto lg:border-t lg:pt-2 lg:pr-0"
          trackClassName="h-2.5"
        />
      </div>
      <div className="mt-6 flex flex-wrap gap-2 border-t border-outline-variant pt-4 lg:flex-col lg:border-t-0 lg:pt-0">
        <UpdateProgressButton
          size="large"
          icon="bookmark"
          wasSaved={wasSaved}
          onClick={onUpdateProgress}
        />
        <Button size="large" variant="secondary" icon="edit_note" onClick={onComment}>
          Novo comentário
        </Button>
      </div>
      <p role="status" className="sr-only">
        {wasSaved && `Progresso salvo na página ${currentPage}.`}
      </p>
    </section>
  );
}
