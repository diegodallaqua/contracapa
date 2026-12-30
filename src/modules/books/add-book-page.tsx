import { useRef, useState } from 'react';
import { Link } from 'react-router';
import type { Reading } from '@/modules/readings/readings.api';
import { Button } from '@/shared/components/button';
import { StatusMessage } from '@/shared/components/feedback';
import { Page, PageHeading } from '@/shared/components/page';
import { SearchField } from '@/shared/components/search-field';
import { useIsDesktop } from '@/shared/hooks/use-media-query';
import type { BookResult } from './books.api';
import { BookSearchResults } from './components/book-search-results';
import { EditionDialog } from './components/edition-dialog';
import { ManualBookForm } from './components/manual-book-form';

const MANUAL_FORM_ID = 'cadastro-manual';
const CARD = 'rounded-lg border border-outline-variant bg-surface p-6';

export function AddBookPage() {
  const isDesktop = useIsDesktop();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<BookResult | null>(null);
  const [added, setAdded] = useState<Reading | null>(null);
  const [isManualFormOpen, setIsManualFormOpen] = useState(false);
  const manualFormToggle = useRef<HTMLButtonElement>(null);

  function closeManualForm() {
    setIsManualFormOpen(false);
    manualFormToggle.current?.focus();
  }

  const confirmation = (
    <StatusMessage
      className={isDesktop ? 'mt-6' : 'mt-4'}
      action={
        <Link
          to="/estante"
          viewTransition
          className="touch-target shrink-0 text-label-md text-primary hover:underline"
        >
          Ver estante
        </Link>
      }
    >
      {added && `"${added.book.title}" (${added.numberOfPages} págs.) adicionado à sua estante.`}
    </StatusMessage>
  );

  return (
    <Page
      title="Adicionar livro"
      className="mx-auto flex max-w-3xl flex-1 flex-col gap-6 px-5 py-6 md:px-6 md:py-8 lg:max-w-6xl"
    >
      <div>
        <PageHeading
          title="Adicionar livro"
          description="Busque pelo título ou autor e confirme o total de páginas da sua edição."
        />
        {isDesktop && confirmation}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
          <div>
            <SearchField
              label="Buscar por título ou autor"
              placeholder="Ex.: Dom Casmurro ou Machado de Assis"
              value={search}
              onChange={setSearch}
            />
            {!isDesktop && confirmation}
          </div>

          <section aria-label="Resultados da busca" className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-headline-md">
                {isDesktop || search ? 'Resultados do catálogo' : 'Catálogo sugerido'}
              </h2>
              {!isDesktop && (
                <Button
                  ref={manualFormToggle}
                  variant="secondary"
                  size="small"
                  icon="edit"
                  aria-expanded={isManualFormOpen}
                  aria-controls={MANUAL_FORM_ID}
                  onClick={() => setIsManualFormOpen(!isManualFormOpen)}
                >
                  Cadastrar manualmente
                </Button>
              )}
            </div>
            <BookSearchResults
              search={search}
              manualFormHint={
                isDesktop
                  ? 'Use o formulário "Cadastrar manualmente" ao lado.'
                  : 'Você pode usar a opção "Cadastrar manualmente" acima.'
              }
              onSelect={setSelected}
            />
          </section>
        </div>

        {isDesktop && (
          <aside className={`${CARD} lg:col-span-5`}>
            <h2 className="mb-1 font-display text-headline-md">Cadastrar manualmente</h2>
            <p className="mb-4 text-body-md text-on-surface-muted">
              Não encontrou sua edição? Informe os dados abaixo para incluí-la na estante.
            </p>
            {/* The key clears the fields after each book. */}
            <ManualBookForm key={added?.id} onAdded={setAdded} />
          </aside>
        )}
        {!isDesktop && isManualFormOpen && (
          <section id={MANUAL_FORM_ID} aria-label="Cadastro manual" className={CARD}>
            <h2 className="mb-1 font-display text-headline-md">Cadastrar livro manualmente</h2>
            <p className="mb-4 text-body-md text-on-surface-muted">
              Informe os dados da sua edição para proteger seus comentários por página.
            </p>
            <ManualBookForm
              onCancel={closeManualForm}
              onAdded={(reading) => {
                setAdded(reading);
                closeManualForm();
              }}
            />
          </section>
        )}
      </div>

      {selected && (
        <EditionDialog book={selected} onAdded={setAdded} onClose={() => setSelected(null)} />
      )}
    </Page>
  );
}
