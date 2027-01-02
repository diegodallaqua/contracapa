import { useState } from 'react';
import type { CatalogBook } from '@/modules/books/books.api';
import { BookCover } from '@/modules/books/components/book-cover';
import { ItemAction } from '@/shared/components/item-action';
import { ConfirmDialog } from '@/shared/components/modal';
import { pluralize } from '@/shared/lib/format';
import { deleteBook, listBooks } from './admin.api';
import { AdminItem, AdminList } from './components/admin-list';
import { AdminPage } from './components/admin-page';
import { BookDialog } from './components/book-dialog';
import { ReviewDialog } from './components/review-dialog';
import { useAdminList } from './use-admin-list';

type OpenDialog =
  { type: 'form'; book?: CatalogBook } | { type: 'review' | 'delete'; book: CatalogBook };

export function BooksAdminPage() {
  const list = useAdminList('admin-books', listBooks);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setDialog(null);

  return (
    <AdminPage title="Livros">
      <AdminList
        list={list}
        searchLabel="Buscar por título ou autor"
        createLabel="Novo livro"
        emptyMessage="Nenhum livro encontrado."
        onCreate={() => setDialog({ type: 'form' })}
      >
        {(book) => (
          <AdminItem
            key={book.id}
            name={book.title}
            extraAction={
              <ItemAction
                icon="auto_stories"
                label="Ver resenha"
                target={`de ${book.title}`}
                onClick={() => setDialog({ type: 'review', book })}
              />
            }
            onEdit={() => setDialog({ type: 'form', book })}
            onDelete={() => setDialog({ type: 'delete', book })}
          >
            <div className="flex items-center gap-4">
              <BookCover coverUrl={book.coverUrl} className="h-20 w-14" />
              <div className="min-w-0">
                <h2 className="font-display text-title-md wrap-break-word">{book.title}</h2>
                <p className="text-body-md text-on-surface-muted">
                  {book.author ?? 'Autor não informado'}
                </p>
                <p className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  {book.suggestedNumberOfPages
                    ? pluralize(book.suggestedNumberOfPages, 'página', 'páginas')
                    : 'Total de páginas não informado'}
                </p>
              </div>
            </div>
          </AdminItem>
        )}
      </AdminList>

      {dialog?.type === 'form' && (
        <BookDialog book={dialog.book} onSaved={list.refresh} onClose={closeDialog} />
      )}
      {dialog?.type === 'review' && (
        <ReviewDialog book={dialog.book} onChanged={list.refresh} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Excluir livro?"
          description={`"${dialog.book.title}" sai de todas as estantes, junto com o progresso e os comentários dos leitores. Não é possível desfazer.`}
          confirmLabel="Excluir livro"
          onConfirm={async () => {
            await deleteBook(dialog.book.id);
            list.refresh(`"${dialog.book.title}" foi excluído.`);
          }}
          onClose={closeDialog}
        />
      )}
    </AdminPage>
  );
}
