import { useState } from 'react';
import { MAX_COMMENT_LENGTH } from '@/modules/comments/comments.schemas';
import { SelectField, TextAreaField, TextField } from '@/shared/components/fields';
import { Form, FormActions } from '@/shared/components/form';
import { Modal } from '@/shared/components/modal';
import { SearchField } from '@/shared/components/search-field';
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';
import { useResource } from '@/shared/hooks/use-resource';
import { createComment, searchReadings, updateComment, type ModeratedComment } from '../admin.api';
import { commentChangesSchema, newCommentSchema } from '../admin.schemas';

interface CommentDialogProps {
  /** Comment being edited. Without it, the window creates a new one. */
  comment?: ModeratedComment;
  onSaved: (message: string) => void;
  onClose: () => void;
}

export function CommentDialog({ comment, onSaved, onClose }: CommentDialogProps) {
  const fields = (
    <>
      <TextField
        label="Página de referência"
        name="page"
        type="number"
        min={1}
        max={comment?.reading.numberOfPages}
        defaultValue={comment?.page}
        hint="Conforme a edição do leitor."
        className="max-w-36"
      />
      <TextAreaField
        label="Comentário"
        name="text"
        maxLength={MAX_COMMENT_LENGTH}
        defaultValue={comment?.text}
      />
    </>
  );

  if (comment) {
    const { readerName, bookTitle, numberOfPages } = comment.reading;

    return (
      <Modal
        title="Editar comentário"
        description={`${readerName} em ${bookTitle}, edição de ${numberOfPages} páginas`}
        size="lg"
        onClose={onClose}
      >
        {(close) => (
          <Form
            schema={commentChangesSchema}
            onSubmit={async (values) => {
              await updateComment(comment.id, values);
              onSaved('Comentário atualizado.');
              close();
            }}
          >
            {fields}
            <FormActions submitLabel="Salvar comentário" onCancel={close} />
          </Form>
        )}
      </Modal>
    );
  }

  return (
    <Modal
      title="Novo comentário"
      description="Ele aparece com o nome do leitor escolhido."
      size="lg"
      onClose={onClose}
    >
      {(close) => (
        <Form
          schema={newCommentSchema}
          onSubmit={async (values) => {
            await createComment(values);
            onSaved('Comentário criado.');
            close();
          }}
        >
          <ReadingField />
          {fields}
          <FormActions submitLabel="Criar comentário" onCancel={close} />
        </Form>
      )}
    </Modal>
  );
}

/** Every comment belongs to a book on the shelf of a reader. The search narrows a long list. */
function ReadingField() {
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search.trim(), 250);
  const { data: readings = [], error } = useResource(`reading-options:${term}`, (signal) =>
    searchReadings(term, signal),
  );

  return (
    <>
      <SearchField
        label="Buscar por leitor ou livro"
        placeholder="Ex.: Clara ou Dom Casmurro"
        value={search}
        onChange={setSearch}
      />
      <SelectField label="Leitor e livro" name="readingId" hint={error}>
        <option value="">
          {readings.length > 0 ? 'Escolha uma opção' : 'Nenhuma leitura encontrada'}
        </option>
        {readings.map(({ id, readerName, bookTitle, numberOfPages }) => (
          <option key={id} value={id}>
            {readerName} · {bookTitle} ({numberOfPages} págs.)
          </option>
        ))}
      </SelectField>
    </>
  );
}
