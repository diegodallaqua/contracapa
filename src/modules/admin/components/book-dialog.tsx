import { saveCover, type CatalogBook } from '@/modules/books/books.api';
import { CoverField } from '@/modules/books/components/cover-field';
import { TextField } from '@/shared/components/fields';
import { Form, FormActions } from '@/shared/components/form';
import { Modal } from '@/shared/components/modal';
import { createBook, updateBook } from '../admin.api';
import { bookSchema } from '../admin.schemas';

interface BookDialogProps {
  /** Book being edited. Without it, the window creates a new one. */
  book?: CatalogBook;
  onSaved: (message: string) => void;
  onClose: () => void;
}

export function BookDialog({ book, onSaved, onClose }: BookDialogProps) {
  return (
    <Modal title={book ? 'Editar livro' : 'Novo livro'} size="lg" onClose={onClose}>
      {(close) => (
        <Form
          schema={bookSchema}
          onSubmit={async ({ cover, coverUrl, ...values }) => {
            const data = { ...values, coverUrl: await saveCover({ cover, coverUrl }) };
            await (book ? updateBook(book.id, data) : createBook(data));
            onSaved(`"${data.title}" foi ${book ? 'atualizado' : 'criado'}.`);
            close();
          }}
        >
          <TextField label="Título" name="title" maxLength={255} defaultValue={book?.title} />
          <TextField
            label="Autor (opcional)"
            name="author"
            maxLength={255}
            defaultValue={book?.author ?? ''}
            required={false}
          />
          <TextField
            label="Total de páginas da edição padrão (opcional)"
            name="suggestedNumberOfPages"
            type="number"
            min={1}
            defaultValue={book?.suggestedNumberOfPages ?? ''}
            hint="Cada leitor confirma o total da própria edição ao adicionar o livro."
            required={false}
          />
          <CoverField savedCover={book?.coverUrl} />
          <TextField
            label="Identificador na Open Library (opcional)"
            name="openLibraryId"
            defaultValue={book?.openLibraryId ?? ''}
            hint="Código da obra, como OL1003040W."
            required={false}
          />
          <FormActions submitLabel="Salvar livro" onCancel={close} />
        </Form>
      )}
    </Modal>
  );
}
