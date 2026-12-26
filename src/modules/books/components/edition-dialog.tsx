import { createReading, type Reading } from '@/modules/readings/readings.api';
import { TextField } from '@/shared/components/fields';
import { Form, FormActions } from '@/shared/components/form';
import { Modal } from '@/shared/components/modal';
import { importBook, type BookResult } from '../books.api';
import { editionSchema } from '../books.schemas';

interface EditionDialogProps {
  book: BookResult;
  onAdded: (reading: Reading) => void;
  onClose: () => void;
}

export function EditionDialog({ book, onAdded, onClose }: EditionDialogProps) {
  /** A work of the Open Library only enters the local catalog when someone chooses it. */
  async function addToShelf(numberOfPages: number): Promise<Reading> {
    const bookId = book.id ?? (await importBook(book.openLibraryId)).id;
    return createReading({ bookId, numberOfPages });
  }

  return (
    <Modal title="Confirmar sua edição" description={book.title} onClose={onClose}>
      {(close) => (
        <Form
          schema={editionSchema}
          onSubmit={async ({ numberOfPages }) => {
            onAdded(await addToShelf(numberOfPages));
            close();
          }}
        >
          <TextField
            label="Total de páginas da minha edição"
            name="numberOfPages"
            type="number"
            min={1}
            defaultValue={book.suggestedNumberOfPages ?? ''}
            hint="Usamos esse total para calcular a porcentagem e bloquear spoilers."
          />
          <FormActions submitLabel="Confirmar e adicionar" onCancel={close} />
        </Form>
      )}
    </Modal>
  );
}
