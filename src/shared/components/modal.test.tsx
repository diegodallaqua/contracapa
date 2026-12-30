import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/http-client';
import { ConfirmDialog, Modal } from './modal';

describe('Modal', () => {
  it('has a name, starts at the first field and can be closed', async () => {
    const onClose = vi.fn();
    render(
      <Modal title="Atualizar progresso" onClose={onClose}>
        {() => <input aria-label="Página" />}
      </Modal>,
    );
    expect(screen.getByRole('dialog', { name: 'Atualizar progresso' })).toBeVisible();
    expect(screen.getByLabelText('Página')).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Fechar janela' }));

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  it('can start at something other than the first field', () => {
    render(
      <Modal title="Atualizar progresso" initialFocus="input[type=range]" onClose={vi.fn()}>
        {() => (
          <>
            <input aria-label="Página" />
            <input type="range" aria-label="Marcador" />
          </>
        )}
      </Modal>,
    );

    expect(screen.getByLabelText('Marcador')).toHaveFocus();
  });

  it('tells when it has left the screen', async () => {
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const animations = vi
      .spyOn(HTMLDialogElement.prototype, 'getAnimations')
      .mockReturnValue([{ finished } as unknown as Animation]);
    const onLeft = vi.fn();
    render(
      <Modal title="Atualizar progresso" onClose={vi.fn()}>
        {(close, hasLeft) => (
          <button
            type="button"
            onClick={() => {
              close();
              void hasLeft().then(onLeft);
            }}
          >
            Salvar
          </button>
        )}
      </Modal>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onLeft).not.toHaveBeenCalled();

    finish();
    await waitFor(() => expect(onLeft).toHaveBeenCalledOnce());
    animations.mockRestore();
  });
});

describe('ConfirmDialog', () => {
  function renderDialog(onConfirm: () => Promise<void>) {
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        title="Excluir comentário?"
        description="Não é possível desfazer."
        confirmLabel="Excluir"
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    );
    return onClose;
  }

  it('explains the consequences and closes after confirming', async () => {
    const onConfirm = vi.fn(() => Promise.resolve());
    const onClose = renderDialog(onConfirm);
    expect(screen.getByRole('alertdialog')).toHaveAccessibleDescription('Não é possível desfazer.');

    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }));

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('does nothing when it is cancelled', async () => {
    const onConfirm = vi.fn(() => Promise.resolve());
    const onClose = renderDialog(onConfirm);

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('stays open to explain a failure and allows another attempt', async () => {
    const onConfirm = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new ApiError('ANY', 'O servidor recusou.'))
      .mockResolvedValueOnce();
    const onClose = renderDialog(onConfirm);

    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('O servidor recusou.');
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });
});
