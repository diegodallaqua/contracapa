import { useState } from 'react';
import { useCurrentUser } from '@/modules/auth/auth-context';
import { Button, ButtonLink } from '@/shared/components/button';
import { ErrorState, Loading, Placeholder } from '@/shared/components/feedback';
import { Page, PageHeading } from '@/shared/components/page';
import { useResource } from '@/shared/hooks/use-resource';
import { pluralize } from '@/shared/lib/format';
import { EmptyShelf } from './components/empty-shelf';
import { ProgressDialog } from './components/progress-dialog';
import { ReadingCard } from './components/reading-card';
import { listReadings, type Reading } from './readings.api';

export function ShelfPage() {
  const isDemo = useCurrentUser().type === 'demo';
  const { data: readings, error, reload, setData } = useResource('readings', listReadings);
  const [isSimulatingEmpty, setIsSimulatingEmpty] = useState(false);
  const [updating, setUpdating] = useState<Reading | null>(null);
  const [saved, setSaved] = useState<Reading | null>(null);
  const isEmpty = readings?.length === 0 || isSimulatingEmpty;

  function openDialog(reading: Reading) {
    setSaved(null);
    setUpdating(reading);
  }

  function handleSaved(reading: Reading) {
    setData(readings?.map((other) => (other.id === reading.id ? reading : other)) ?? []);
    setSaved(reading);
  }

  function renderShelf() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!readings) return <ShelfLoading />;
    if (isEmpty) return <EmptyShelf />;

    return (
      <section aria-label="Livros em leitura" className="shelf">
        {readings.map((reading) => (
          <ReadingCard
            key={reading.id}
            reading={reading}
            wasSaved={reading.id === saved?.id}
            onUpdateProgress={() => openDialog(reading)}
          />
        ))}
      </section>
    );
  }

  return (
    <Page title="Minha estante" className="mx-auto max-w-6xl flex-1 px-5 py-6 md:px-6 md:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 lg:mb-8 lg:items-end">
        <PageHeading
          title="Minha estante"
          description="Livros que você está lendo agora, com discussões protegidas por página."
        />
        <div className="flex items-center gap-2">
          {isDemo && (
            <Button
              variant="neutral"
              size="small"
              onClick={() => setIsSimulatingEmpty(!isSimulatingEmpty)}
            >
              {isSimulatingEmpty ? 'Ver livros em leitura' : 'Simular estante vazia'}
            </Button>
          )}
          {/* The empty shelf has its own way to the same place. */}
          {!isEmpty && (
            <ButtonLink to="/adicionar-livro" viewTransition icon="add" className="lg:px-6">
              Adicionar livro
            </ButtonLink>
          )}
        </div>
      </div>

      {renderShelf()}

      <p role="status" className="sr-only">
        {saved && `${saved.book.title}: progresso salvo na página ${saved.currentPage}.`}
      </p>

      {updating && (
        <ProgressDialog
          reading={updating}
          description={`${updating.book.title} · ${pluralize(updating.numberOfPages, 'página', 'páginas')}`}
          hint={`Arraste o marcador ou digite um número entre 1 e ${updating.numberOfPages}.`}
          onSaved={handleSaved}
          onClose={() => setUpdating(null)}
        />
      )}
    </Page>
  );
}

function ShelfLoading() {
  return (
    <Loading label="Carregando sua estante…">
      <div className="shelf">
        {[1, 2, 3, 4].map((book) => (
          <div key={book}>
            <Placeholder className="aspect-2/3 rounded-b-none" />
            <div className="shelf-board" />
            <div className="mt-4 space-y-3">
              <Placeholder className="h-5" />
              <Placeholder className="h-4 w-2/3" />
              <Placeholder className="h-2" />
              <Placeholder className="h-11" />
            </div>
          </div>
        ))}
      </div>
    </Loading>
  );
}
