import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { Form } from '@/shared/components/form';
import { coverFields } from '../books.schemas';
import { CoverField } from './cover-field';

const image = (name: string) => new File(['capa'], name, { type: 'image/png' });

function renderField(savedCover?: string) {
  const { container } = render(
    <Form schema={z.object(coverFields)} onSubmit={() => Promise.resolve()}>
      <CoverField savedCover={savedCover} />
    </Form>,
  );
  const shownCover = () => container.querySelector('img')?.getAttribute('src');
  return { user: userEvent.setup(), shownCover };
}

describe('CoverField', () => {
  it('shows the chosen image, which can be changed', async () => {
    const release = vi.spyOn(URL, 'revokeObjectURL');
    const { user, shownCover } = renderField();
    expect(shownCover()).toBeUndefined();

    await user.upload(screen.getByLabelText(/Escolher imagem/), image('primeira.png'));
    expect(shownCover()).toBe('blob:primeira.png');

    await user.upload(screen.getByLabelText(/Trocar imagem/), image('segunda.png'));
    expect(shownCover()).toBe('blob:segunda.png');
    expect(release).toHaveBeenCalledWith('blob:primeira.png');
  });

  it('starts with the cover that the book already has and can go without any', async () => {
    const { user, shownCover } = renderField('/covers/dom-casmurro.webp');
    expect(shownCover()).toBe('/covers/dom-casmurro.webp');

    await user.click(screen.getByRole('button', { name: 'Remover capa' }));

    expect(shownCover()).toBeUndefined();
    expect(screen.getByLabelText(/^Capa/)).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Remover capa' })).not.toBeInTheDocument();
  });
});
