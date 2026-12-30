import { useState } from 'react';
import { useCurrentUser } from '@/modules/auth/auth-context';
import { Button, ButtonLink } from '@/shared/components/button';
import { EmptyState, ErrorState, Loading } from '@/shared/components/feedback';
import { Page, PageHeading } from '@/shared/components/page';
import { useResource } from '@/shared/hooks/use-resource';
import { pluralize } from '@/shared/lib/format';
import { ProgressDialog } from './components/progress-dialog';
import { ReadingCard } from './components/reading-card';
import { listReadings, type Reading } from './readings.api';

const GRID = 'grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3';

export function ShelfPage() {
  const isDemo = useCurrentUser().type === 'demo';
  const { data: readings, error, reload, setData } = useResource('readings', listReadings);
  const [isSimulatingEmpty, setIsSimulatingEmpty] = useState(false);
  const [updating, setUpdating] = useState<Reading | null>(null);
  const [saved, setSaved] = useState<Reading | null>(null);

  function handleSaved(reading: Reading) {
    setData(readings?.map((other) => (other.id === reading.id ? reading : other)) ?? []);
    setSaved(reading);
  }

  function renderShelf() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!readings) return <ShelfLoading />;
    if (readings.length === 0 || isSimulatingEmpty) return <EmptyShelf />;

    return (
      <section aria-label="Livros em leitura" className={GRID}>
        {readings.map((reading) => (
          <ReadingCard
            key={reading.id}
            reading={reading}
            onUpdateProgress={() => setUpdating(reading)}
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
          <ButtonLink to="/adicionar-livro" viewTransition icon="add" className="lg:px-6">
            Adicionar livro
          </ButtonLink>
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
          hint={`Digite um número entre 1 e ${updating.numberOfPages}.`}
          onSaved={handleSaved}
          onClose={() => setUpdating(null)}
        />
      )}
    </Page>
  );
}

function EmptyShelf() {
  return (
    <EmptyState
      icon="menu_book"
      title="Sua estante ainda está vazia"
      action={
        <ButtonLink to="/adicionar-livro" viewTransition icon="add" size="extraLarge">
          Escolher meu primeiro livro
        </ButtonLink>
      }
    >
      Adicione o livro que você está lendo agora para registrar sua página atual e acompanhar os
      comentários do clube sem spoilers.
    </EmptyState>
  );
}

function ShelfLoading() {
  return (
    <Loading label="Carregando sua estante…">
      <div className={GRID}>
        {[1, 2, 3].map((card) => (
          <div
            key={card}
            className="flex h-56 flex-col gap-4 rounded-md border border-outline-variant bg-surface p-6"
          >
            <div className="flex gap-4">
              <div className="h-28 w-20 rounded-sm bg-surface-container" />
              <div className="flex-1 space-y-2">
                <div className="h-6 rounded-sm bg-surface-container" />
                <div className="h-4 w-2/3 rounded-sm bg-surface-container" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Loading>
  );
}
