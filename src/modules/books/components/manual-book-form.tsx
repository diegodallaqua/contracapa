import { createReading, type Reading } from '@/modules/readings/readings.api';
import { TextField } from '@/shared/components/fields';
import { Form, FormActions, FormErrorMessage, SubmitButton } from '@/shared/components/form';
import { createBook, saveCover } from '../books.api';
import { manualBookSchema } from '../books.schemas';
import { CoverField } from './cover-field';

interface ManualBookFormProps {
  onAdded: (reading: Reading) => void;
  /** Present on phones, where the form only appears when requested. */
  onCancel?: () => void;
}

const PLACEHOLDER = 'placeholder:text-placeholder';

export function ManualBookForm({ onAdded, onCancel }: ManualBookFormProps) {
  return (
    <Form
      schema={manualBookSchema}
      onSubmit={async ({ title, author, numberOfPages, ...cover }) => {
        const coverUrl = await saveCover(cover);
        const { id } = await createBook({ title, author, numberOfPages, coverUrl });
        onAdded(await createReading({ bookId: id, numberOfPages }));
      }}
    >
      <TextField
        label="Título do livro"
        name="title"
        maxLength={255}
        placeholder="Ex.: Iracema"
        className={PLACEHOLDER}
        autoFocus={Boolean(onCancel)}
      />
      <div className={`grid grid-cols-1 gap-4 ${onCancel ? 'sm:grid-cols-2' : ''}`}>
        <TextField
          label="Autor"
          name="author"
          maxLength={255}
          placeholder="Ex.: José de Alencar"
          className={PLACEHOLDER}
        />
        <TextField
          label="Total de páginas da edição"
          name="numberOfPages"
          type="number"
          min={1}
          placeholder="Ex.: 128"
          className={PLACEHOLDER}
        />
      </div>
      <CoverField />
      {onCancel ? (
        <FormActions submitLabel="Adicionar à estante" onCancel={onCancel} className="pt-1" />
      ) : (
        <>
          <FormErrorMessage />
          <SubmitButton variant="secondary" className="mt-1 w-full">
            Cadastrar e adicionar
          </SubmitButton>
        </>
      )}
    </Form>
  );
}
