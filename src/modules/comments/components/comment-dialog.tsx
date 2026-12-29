import type { Reading } from '@/modules/readings/readings.api';
import { TextAreaField, TextField } from '@/shared/components/fields';
import { Form, FormActions } from '@/shared/components/form';
import { Modal } from '@/shared/components/modal';
import { publishComment, updateComment, type Comment } from '../comments.api';
import { commentSchema, MAX_COMMENT_LENGTH } from '../comments.schemas';

interface CommentDialogProps {
  reading: Reading;
  /** Comment being edited. Without it, the window writes a new one. */
  comment?: Comment;
  onSaved: () => void;
  onClose: () => void;
}

export function CommentDialog({ reading, comment, onSaved, onClose }: CommentDialogProps) {
  return (
    <Modal
      title={comment ? 'Editar comentário' : 'Novo comentário'}
      description="Seu comentário só aparecerá para quem já chegou à página indicada."
      size="lg"
      onClose={onClose}
    >
      {(close) => (
        <Form
          schema={commentSchema(reading.numberOfPages)}
          onSubmit={async (values) => {
            await (comment
              ? updateComment(comment.id, values)
              : publishComment(reading.id, values));
            onSaved();
            close();
          }}
        >
          <TextField
            label="Página de referência"
            name="page"
            type="number"
            min={1}
            max={reading.numberOfPages}
            defaultValue={comment?.page ?? reading.currentPage}
            hint={
              comment
                ? undefined
                : 'Preenchido com sua página atual; ajuste se quiser comentar um trecho anterior.'
            }
            className="max-w-36"
          />
          <TextAreaField
            label="Comentário"
            name="text"
            maxLength={MAX_COMMENT_LENGTH}
            defaultValue={comment?.text}
            placeholder="Escreva suas impressões sobre este momento da leitura..."
          />
          <FormActions
            submitLabel={comment ? 'Salvar comentário' : 'Publicar comentário'}
            onCancel={close}
          />
        </Form>
      )}
    </Modal>
  );
}
