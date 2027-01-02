import { useState } from 'react';
import type { CatalogBook } from '@/modules/books/books.api';
import { messageOf } from '@/shared/api/http-client';
import { Button } from '@/shared/components/button';
import { Loading, Placeholder } from '@/shared/components/feedback';
import { Modal } from '@/shared/components/modal';
import { useResource } from '@/shared/hooks/use-resource';
import { getReview, hideReview, rewriteReview, type BookReview } from '../admin.api';

const SITUATIONS: Record<BookReview['status'], string> = {
  pending:
    'Na fila para ser escrita. Se a cota gratuita do dia acabar, ela fica para o dia seguinte.',
  ready: 'Publicada. Ao gerar de novo, ela sai da página do livro até a próxima ficar pronta.',
  unavailable:
    'Sem resenha. A IA não conhece bem este livro, ou os textos dela não passaram na revisão.',
  hidden: 'Oculta. Os leitores não veem este texto.',
};

interface ReviewDialogProps {
  book: CatalogBook;
  onChanged: (message: string) => void;
  onClose: () => void;
}

/** What the LLM wrote about a book, and what administrators can do about it. */
export function ReviewDialog({ book, onChanged, onClose }: ReviewDialogProps) {
  const { data: review, error } = useResource(`book-review:${book.id}`, (signal) =>
    getReview(book.id, signal),
  );

  return (
    <Modal title="Resenha escrita por IA" description={book.title} size="lg" onClose={onClose}>
      {(close) => (
        <div className="flex flex-col gap-4">
          {error && <ErrorMessage>{error}</ErrorMessage>}
          {!review && !error && <ReviewLoading />}
          {review && (
            <>
              <p className="text-label-md">{SITUATIONS[review.status]}</p>
              {review.text && (
                <p className="text-body-md text-pretty wrap-anywhere whitespace-pre-line">
                  {review.text}
                </p>
              )}
              {review.llmModel && (
                <p className="text-label-sm wrap-anywhere text-on-surface-muted">
                  Modelo: {review.llmModel}
                </p>
              )}
              <ReviewActions
                book={book}
                status={review.status}
                onChanged={(message) => {
                  onChanged(message);
                  close();
                }}
              />
            </>
          )}
        </div>
      )}
    </Modal>
  );
}

function ReviewLoading() {
  return (
    <Loading label="Carregando a resenha…">
      <div className="flex flex-col gap-3">
        <Placeholder className="h-4 w-2/3" />
        <Placeholder className="h-4" />
        <Placeholder className="h-4" />
        <Placeholder className="h-4 w-1/2" />
      </div>
    </Loading>
  );
}

function ErrorMessage({ children }: { children: string }) {
  return (
    <p role="alert" className="text-label-md text-error">
      {children}
    </p>
  );
}

interface ReviewActionsProps extends Pick<ReviewDialogProps, 'book' | 'onChanged'> {
  status: BookReview['status'];
}

function ReviewActions({ book, status, onChanged }: ReviewActionsProps) {
  const [running, setRunning] = useState<'rewrite' | 'hide'>();
  const [error, setError] = useState<string>();

  async function run(action: 'rewrite' | 'hide') {
    if (running) return;

    setRunning(action);
    setError(undefined);
    try {
      if (action === 'hide') {
        await hideReview(book.id);
        onChanged(`A resenha de "${book.title}" foi ocultada.`);
      } else {
        await rewriteReview(book.id);
        onChanged(`A resenha de "${book.title}" voltou para a fila.`);
      }
    } catch (cause) {
      setError(messageOf(cause));
      setRunning(undefined);
    }
  }

  if (status === 'pending') return null;

  return (
    <>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {/* Stays on the edge of the window, over its padding, while a long text scrolls. */}
      <footer className="sticky -bottom-6 -mx-6 -mb-6 flex flex-wrap items-center justify-end gap-2 border-t border-outline-variant bg-surface px-6 py-4">
        {status === 'ready' && (
          <Button variant="neutral" isLoading={running === 'hide'} onClick={() => run('hide')}>
            Ocultar resenha
          </Button>
        )}
        <Button
          variant="secondary"
          isLoading={running === 'rewrite'}
          onClick={() => run('rewrite')}
        >
          Gerar de novo
        </Button>
      </footer>
    </>
  );
}
