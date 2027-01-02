import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ReviewCard } from './review-card';

describe('ReviewCard', () => {
  it('tells that an AI wrote it and that it can be wrong', () => {
    render(<ReviewCard text="Um marido conta a própria história." />);

    expect(screen.getByRole('heading', { name: 'Resenha escrita por IA' })).toBeInTheDocument();
    expect(screen.getByText('Sem spoilers, mas pode conter imprecisões')).toBeInTheDocument();
    expect(screen.getByText('Um marido conta a própria história.')).toBeInTheDocument();
  });

  it('opens and closes the whole text', async () => {
    const user = userEvent.setup();
    render(<ReviewCard text="Um marido conta a própria história." />);

    await user.click(screen.getByRole('button', { name: 'Ler resenha completa', expanded: false }));
    await user.click(screen.getByRole('button', { name: 'Mostrar menos', expanded: true }));

    expect(screen.getByRole('button', { name: 'Ler resenha completa' })).toBeInTheDocument();
  });

  it('keeps the reader by the card when the long text closes', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
    const user = userEvent.setup();
    render(<ReviewCard text="Um marido conta a própria história." />);

    await user.click(screen.getByRole('button', { name: 'Ler resenha completa' }));
    expect(scrollIntoView).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Mostrar menos' }));
    expect(scrollIntoView.mock.contexts).toEqual([screen.getByRole('article')]);
  });

  it('shows HTML as plain text', () => {
    render(<ReviewCard text={'<img src="x" onerror="alert(1)">'} />);

    expect(screen.getByText('<img src="x" onerror="alert(1)">')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
