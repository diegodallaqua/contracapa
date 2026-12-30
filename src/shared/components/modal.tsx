import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { messageOf } from '../api/http-client';
import { Button } from './button';
import { Icon } from './icon';

interface ModalProps {
  title: string;
  description?: ReactNode;
  size?: 'md' | 'lg';
  /** Selector of what receives the focus at first, when it is not the first field. */
  initialFocus?: string;
  /** Called after the window has left the screen. */
  onClose: () => void;
  /** After closing it, whoever changes the page behind the window can wait for it to leave. */
  children: (close: () => void, hasLeft: () => Promise<void>) => ReactNode;
}

/** Opens a native dialog, which keeps the focus inside it and closes with Esc. */
function useDialog(onClose: () => void, initialFocus = 'input, select, textarea') {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;

    dialog.showModal();
    dialog.querySelector<HTMLElement>(initialFocus)?.focus();
  }, [initialFocus]);

  async function hasLeft() {
    const animations = ref.current?.getAnimations() ?? [];
    await Promise.allSettled(animations.map(({ finished }) => finished));
  }

  async function handleClose() {
    await hasLeft();
    onClose();
  }

  return {
    dialogProps: { ref, onClose: handleClose },
    close: () => ref.current?.close(),
    hasLeft,
  };
}

const DIALOG =
  'modal m-auto w-[calc(100%-2rem)] rounded-lg border border-outline-variant bg-surface p-6 text-on-surface';

export function Modal({
  title,
  description,
  size = 'md',
  initialFocus,
  onClose,
  children,
}: ModalProps) {
  const { dialogProps, close, hasLeft } = useDialog(onClose, initialFocus);
  const titleId = useId();

  return (
    <dialog
      {...dialogProps}
      aria-labelledby={titleId}
      className={`${DIALOG} ${size === 'lg' ? 'max-w-lg' : 'max-w-md'}`}
    >
      <header className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 id={titleId} className="font-display text-headline-md">
            {title}
          </h2>
          {description && <p className="text-body-md text-on-surface-muted">{description}</p>}
        </div>
        <button
          type="button"
          aria-label="Fechar janela"
          onClick={close}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-surface-container"
        >
          <Icon name="close" className="size-5.5" />
        </button>
      </header>
      {children(close, hasLeft)}
    </dialog>
  );
}

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** Asks for confirmation before something that cannot be undone. The focus starts on "Cancelar". */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const { dialogProps, close } = useDialog(onClose);
  const [error, setError] = useState<string>();
  const [isConfirming, setIsConfirming] = useState(false);
  const id = useId();

  async function confirm() {
    if (isConfirming) return;

    setError(undefined);
    setIsConfirming(true);
    try {
      await onConfirm();
      close();
    } catch (cause) {
      setError(messageOf(cause));
      setIsConfirming(false);
    }
  }

  return (
    <dialog
      {...dialogProps}
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className={`${DIALOG} max-w-md`}
    >
      <h2 id={`${id}-title`} className="mb-2 font-display text-headline-md">
        {title}
      </h2>
      <p id={`${id}-description`} className="mb-6 text-body-md text-on-surface-muted">
        {description}
      </p>
      {error && (
        <p role="alert" className="mb-4 text-label-md text-error">
          {error}
        </p>
      )}
      <footer className="flex items-center justify-end gap-2">
        <Button variant="neutral" onClick={close}>
          Cancelar
        </Button>
        <Button variant="danger" size="large" isLoading={isConfirming} onClick={confirm}>
          {confirmLabel}
        </Button>
      </footer>
    </dialog>
  );
}
