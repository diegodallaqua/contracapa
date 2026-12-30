import { useState } from 'react';
import { BookmarkSlider } from '@/shared/components/bookmark-slider';
import { TextField } from '@/shared/components/fields';
import { Form, FormActions } from '@/shared/components/form';
import { Modal } from '@/shared/components/modal';
import { useIsTouchScreen } from '@/shared/hooks/use-media-query';
import { toPercent } from '@/shared/lib/format';
import { updateProgress, type Reading } from '../readings.api';
import { progressSchema } from '../readings.schemas';

interface ProgressDialogProps {
  reading: Reading;
  description: string;
  hint: string;
  /** Called after the window has left the screen, so that the reader sees what changes. */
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
  const isTouchScreen = useIsTouchScreen();

  return (
    <Modal
      title="Atualizar progresso"
      description={description}
      initialFocus={isTouchScreen ? 'input[type=range]' : undefined}
      onClose={onClose}
    >
      {(close, hasLeft) => (
        <Form
          schema={progressSchema(reading.numberOfPages)}
          onSubmit={async ({ currentPage }) => {
            const saved = await updateProgress(reading.id, currentPage);
            close();
            await hasLeft();
            onSaved(saved);
          }}
        >
          <PageField reading={reading} hint={hint} />
          <FormActions submitLabel="Salvar página" onCancel={close} />
        </Form>
      )}
    </Modal>
  );
}

/** The page can be typed, or found by dragging the bookmark. Each way follows the other. */
function PageField({ reading, hint }: Pick<ProgressDialogProps, 'reading' | 'hint'>) {
  const { currentPage, numberOfPages } = reading;
  const [page, setPage] = useState(String(currentPage));
  const markedPage = Math.min(Math.max(Math.trunc(Number(page)), 1), numberOfPages);

  return (
    <TextField
      label="Página atual"
      name="currentPage"
      type="number"
      min={1}
      max={numberOfPages}
      value={page}
      onChange={(event) => setPage(event.target.value)}
      hint={hint}
    >
      <div className="flex items-center gap-4">
        <BookmarkSlider
          aria-label="Marcador de página"
          page={markedPage}
          numberOfPages={numberOfPages}
          onChange={(nextPage) => setPage(String(nextPage))}
        />
        <span className="w-10 shrink-0 text-right font-mono text-mono-sm text-on-surface-muted tabular-nums">
          {toPercent(markedPage / numberOfPages)}%
        </span>
      </div>
    </TextField>
  );
}
