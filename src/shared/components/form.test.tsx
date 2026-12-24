import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { ApiError } from '../api/http-client';
import { TextField } from './fields';
import { Form, FormActions } from './form';

const schema = z.object({
  title: z.string().min(1, 'Informe o título.'),
  pages: z.coerce.number().min(1, 'Informe as páginas.'),
});

function renderForm(onSubmit: (values: z.output<typeof schema>) => Promise<void>) {
  render(
    <Form schema={schema} onSubmit={onSubmit}>
      <TextField label="Título" name="title" />
      <TextField label="Páginas" name="pages" type="number" hint="Da sua edição." />
      <FormActions submitLabel="Salvar" onCancel={vi.fn()} />
    </Form>,
  );

  return userEvent.setup();
}

const save = () => screen.getByRole('button', { name: 'Salvar' });

describe('Form', () => {
  it('delivers the converted values', async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const user = renderForm(onSubmit);

    await user.type(screen.getByLabelText('Título'), 'Iracema');
    await user.type(screen.getByLabelText('Páginas'), '128{Enter}');

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Iracema', pages: 128 });
  });

  it('connects the problem to its field and forgets it when it is solved', async () => {
    const user = renderForm(() => Promise.resolve());

    await user.type(screen.getByLabelText('Título'), 'Iracema');
    await user.click(save());
    expect(screen.getByLabelText('Título')).toBeValid();
    expect(screen.getByLabelText('Páginas')).toBeInvalid();
    expect(screen.getByLabelText('Páginas')).toHaveFocus();
    expect(screen.getByLabelText('Páginas')).toHaveAccessibleDescription(
      'Da sua edição. Informe as páginas.',
    );

    await user.type(screen.getByLabelText('Páginas'), '128');
    await user.click(save());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the problem that the API found in a field', async () => {
    const error = new ApiError('CONFLICT', 'Confira os dados.', { title: 'Título repetido.' });
    const user = renderForm(() => Promise.reject(error));

    await user.type(screen.getByLabelText('Título'), 'Iracema');
    await user.type(screen.getByLabelText('Páginas'), '128{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent('Título repetido.');
    expect(screen.getByLabelText('Título')).toHaveFocus();
  });

  it('sends only once while it waits', async () => {
    const onSubmit = vi.fn(() => new Promise<void>(() => undefined));
    const user = renderForm(onSubmit);

    await user.type(screen.getByLabelText('Título'), 'Iracema');
    await user.type(screen.getByLabelText('Páginas'), '128');
    await user.click(save());
    await user.click(save());

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(save()).toHaveAttribute('aria-disabled', 'true');
  });
});
