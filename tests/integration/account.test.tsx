import { screen } from '@testing-library/react';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { apiError, club } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { server } from '../support/server';

const button = (name: string) => screen.findByRole('button', { name });

describe('the account of the reader', () => {
  it('shows the personal data that is stored', async () => {
    const { user } = renderApp('/estante');

    await user.click(await screen.findByRole('link', { name: 'Minha conta' }));

    expect(screen.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
    expect(screen.getByText('Ana Souza')).toBeVisible();
    expect(screen.getByText('ana@example.com')).toBeVisible();
    expect(screen.getByText('1 out. 2026')).toBeVisible();
  });

  it('is deleted only after a confirmation', async () => {
    const { user } = renderApp('/conta');

    await user.click(await button('Excluir conta'));
    expect(await button('Cancelar')).toBeVisible();
    expect(club.user).not.toBeNull();
    await user.click(await button('Excluir minha conta'));

    expect(await button('Criar conta e abrir estante')).toBeVisible();
    expect(club.user).toBeNull();
  });

  it('stays when the server refuses to delete it', async () => {
    server.use(
      http.delete('/api/users/me', () =>
        apiError(409, 'LAST_ADMIN', 'Esta é a única conta de administrador.'),
      ),
    );
    const { user } = renderApp('/conta');

    await user.click(await button('Excluir conta'));
    await user.click(await button('Excluir minha conta'));

    expect(await screen.findByRole('alert')).toHaveTextContent('única conta de administrador');
  });
});

describe('the theme', () => {
  it('can be changed and is remembered', async () => {
    const { user } = renderApp('/conta');

    await user.click(await button('Mudar para tema escuro'));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('contracapa-theme')).toBe('dark');

    await user.click(await button('Mudar para tema claro'));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem('contracapa-theme')).toBe('light');
  });
});
