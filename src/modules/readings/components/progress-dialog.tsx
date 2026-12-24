import { TextField } from '@/shared/components/fields';
import { Form, FormActions } from '@/shared/components/form';
import { Modal } from '@/shared/components/modal';
import { updateProgress, type Reading } from '../readings.api';
import { progressSchema } from '../readings.schemas';

interface ProgressDialogProps {
  reading: Reading;
  description: string;
  hint: string;
  onSaved: (reading: Reading) => void;
  onClose: () => void;
}

export function ProgressDialog({
  reading,
  description,
  hint,
  onSaved,
  onClose,
}: ProgressDialogProps) {
  return (
    <Modal title="Atualizar progresso" description={description} onClose={onClose}>
      {(close) => (
        <Form
          schema={progressSchema(reading.numberOfPages)}
          onSubmit={async ({ currentPage }) => {
            onSaved(await updateProgress(reading.id, currentPage));
            close();
          }}
        >
          <TextField
            label="Página atual"
            name="currentPage"
            type="number"
            min={1}
            max={reading.numberOfPages}
            defaultValue={reading.currentPage}
            hint={hint}
          />
          <FormActions submitLabel="Salvar página" onCancel={close} />
        </Form>
      )}
    </Modal>
  );
}
