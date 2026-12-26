import { Button } from '@/shared/components/button';
import { ErrorState, Loading } from '@/shared/components/feedback';
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';
import { useResource } from '@/shared/hooks/use-resource';
import { searchCatalog, searchOpenLibrary, type BookResult } from '../books.api';
import { BookResultCard } from './book-result-card';

const MIN_OPEN_LIBRARY_LENGTH = 3;

interface BookSearchResultsProps {
  search: string;
  /** Where the reader finds the manual form when nothing is found. */
  manualFormHint: string;
  onSelect: (book: BookResult) => void;
}

/** The local catalog answers first; the Open Library, which is slower, completes the list. */
export function BookSearchResults({ search, manualFormHint, onSelect }: BookSearchResultsProps) {
  const term = search.trim();
  const catalogTerm = useDebouncedValue(term, 250);
  const openLibraryTerm = useDebouncedValue(term, 600);

  const catalog = useResource(`catalog:${catalogTerm}`, (signal) =>
    searchCatalog(catalogTerm, signal),
  );
  const openLibrary = useResource(
    openLibraryTerm.length >= MIN_OPEN_LIBRARY_LENGTH ? `open-library:${openLibraryTerm}` : null,
    (signal) => searchOpenLibrary(openLibraryTerm, signal),
  );

  if (catalog.error) return <ErrorState message={catalog.error} onRetry={catalog.reload} />;
  if (!catalog.data) return <ResultsLoading />;

  const known = new Set(catalog.data.map(({ id }) => id));
  const others = openLibrary.data?.filter(({ id }) => id === null || !known.has(id)) ?? [];
  const isSearching = catalog.isLoading || openLibrary.isLoading || term !== openLibraryTerm;
  const isEmpty = catalog.data.length === 0 && others.length === 0;

  return (
    <>
      <BookList books={catalog.data} onSelect={onSelect} />

      {isEmpty && !isSearching && (
        <p role="status" className="py-4 text-body-md text-on-surface-muted">
          Nenhum livro encontrado na busca. {manualFormHint}
        </p>
      )}

      {openLibrary.isLoading && <Loading label="Buscando na Open Library…" />}
      {openLibrary.error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-md border border-outline-variant bg-surface p-4"
        >
          <p className="text-body-md">{openLibrary.error}</p>
          <Button variant="neutral" size="small" onClick={openLibrary.reload} className="shrink-0">
            Tentar de novo
          </Button>
        </div>
      )}
      {others.length > 0 && !openLibrary.isLoading && (
        <>
          <h3 className="mt-2 font-display text-title-md">Mais resultados na Open Library</h3>
          <BookList books={others} onSelect={onSelect} />
        </>
      )}
    </>
  );
}

function BookList({
  books,
  onSelect,
}: Pick<BookSearchResultsProps, 'onSelect'> & { books: BookResult[] }) {
  if (books.length === 0) return null;

  return (
    <ul className="flex flex-col gap-4">
      {books.map((book) => (
        <li key={book.id ?? book.openLibraryId}>
          <BookResultCard book={book} onAdd={() => onSelect(book)} />
        </li>
      ))}
    </ul>
  );
}

function ResultsLoading() {
  return (
    <Loading label="Carregando o catálogo…">
      <div className="flex flex-col gap-4">
        {[1, 2, 3, 4].map((card) => (
          <div
            key={card}
            className="flex gap-4 rounded-md border border-outline-variant bg-surface p-4"
          >
            <div className="h-20 w-14 rounded-sm bg-surface-container" />
            <div className="flex-1 space-y-2 py-2">
              <div className="h-5 w-1/2 rounded-sm bg-surface-container" />
              <div className="h-4 w-1/3 rounded-sm bg-surface-container" />
            </div>
          </div>
        ))}
      </div>
    </Loading>
  );
}
