import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../support/render-app';

describe('navigation', () => {
  it('moves the focus to the content only when the page changes', async () => {
    const { user } = renderApp('/estante');
    await screen.findByRole('heading', { name: 'Dom Casmurro' });
    expect(document.body).toHaveFocus();

    const menu = within(screen.getByRole('navigation', { name: 'Navegação principal' }));
    await user.click(menu.getByRole('link', { name: 'Adicionar livro' }));

    expect(await screen.findByRole('heading', { name: 'Adicionar livro' })).toBeVisible();
    expect(screen.getByRole('main')).toHaveFocus();
    expect(document.title).toBe('Adicionar livro - Contracapa');
  });

  it('starts with a link that skips the header', async () => {
    const { user } = renderApp('/estante');
    await screen.findByRole('heading', { name: 'Dom Casmurro' });

    await user.tab();
    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('leads back to the shelf from an address that does not exist', async () => {
    const { user } = renderApp('/pagina-perdida');

    await user.click(await screen.findByRole('link', { name: 'Ir para minha estante' }));

    expect(await screen.findByRole('heading', { name: 'Minha estante' })).toBeVisible();
  });
});
