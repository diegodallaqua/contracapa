import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { club, PASSWORD, resetClub } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { setScreen } from '../support/screen-size';
import { server } from '../support/server';

const button = (name: string) => screen.findByRole('button', { name });
const shelf = () => screen.findByRole('heading', { name: 'Minha estante' });

beforeEach(() => {
  club.user = null;
});

describe('creating an account', () => {
  it('opens an empty shelf', async () => {
    const { user } = renderApp();

    await user.type(await screen.findByLabelText('Nome'), 'Bia Lima');
    await user.type(screen.getByLabelText('E-mail'), 'bia@example.com');
    await user.type(screen.getByLabelText('Senha'), PASSWORD);
    await user.click(await button('Criar conta e abrir estante'));

    expect(await shelf()).toBeVisible();
    expect(await screen.findByText('Sua estante ainda está vazia')).toBeVisible();
    expect(screen.getByText('Conectado como Bia Lima')).toBeVisible();
  });

  it('points out one problem at a time, with the focus on the field', async () => {
    const { user } = renderApp('/entrar');

    await user.click(await button('Criar conta e abrir estante'));
    expect(screen.getByRole('alert')).toHaveTextContent('Informe seu nome');
    expect(screen.getByLabelText('Nome')).toHaveFocus();

    await user.type(screen.getByLabelText('Nome'), 'Bia');
    await user.type(screen.getByLabelText('E-mail'), 'bia');
    await user.click(await button('Criar conta e abrir estante'));
    expect(screen.getByRole('alert')).toHaveTextContent('Informe um e-mail válido.');

    await user.type(screen.getByLabelText('E-mail'), '@example.com');
    await user.type(screen.getByLabelText('Senha'), 'curta');
    await user.click(await button('Criar conta e abrir estante'));
    expect(screen.getByLabelText('Senha')).toHaveFocus();
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription(
      'A senha precisa ter pelo menos 8 caracteres.',
    );
  });
});

describe('logging in', () => {
  it('goes back to the page that asked for a login', async () => {
    const { user, router } = renderApp('/adicionar-livro');

    await user.click(await screen.findByRole('tab', { name: 'Entrar' }));
    await user.type(screen.getByLabelText('E-mail'), 'ana@example.com');
    await user.type(screen.getByLabelText('Senha'), PASSWORD);
    await user.click(await button('Entrar na estante'));

    expect(await screen.findByRole('heading', { name: 'Adicionar livro' })).toBeVisible();
    expect(router.state.location.pathname).toBe('/adicionar-livro');
  });

  it('explains when the password is wrong and keeps what was typed', async () => {
    const { user } = renderApp();

    await user.click(await screen.findByRole('tab', { name: 'Entrar' }));
    await user.type(screen.getByLabelText('E-mail'), 'ana@example.com');
    await user.type(screen.getByLabelText('Senha'), 'outra senha');
    await user.click(await button('Entrar na estante'));

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.');
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@example.com');
  });

  it('changes tabs with the arrow keys and shows the password when asked', async () => {
    const { user } = renderApp();

    await user.click(await screen.findByRole('tab', { name: 'Criar conta' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Entrar' })).toHaveFocus();
    expect(screen.getByRole('tabpanel', { name: 'Entrar' })).toBeVisible();
    expect(screen.queryByLabelText('Nome')).not.toBeInTheDocument();

    await user.click(await button('Mostrar senha'));
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'text');
  });
});

describe('the demonstration', () => {
  it('opens without an account', async () => {
    const { user } = renderApp();

    await user.click(await button('Explorar estante de demonstração'));

    expect(await shelf()).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Minha conta' })).not.toBeInTheDocument();
  });

  it('says when it cannot be opened', async () => {
    server.use(http.post('/api/auth/demo', () => HttpResponse.error()));
    const { user } = renderApp();

    await user.click(await button('Explorar estante de demonstração'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Confira sua conexão');
  });

  it('presents the club on the desktop', async () => {
    setScreen('desktop');
    renderApp();

    expect(
      await screen.findByRole('heading', { name: /Converse sobre o livro sem medo/ }),
    ).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Acesse sua estante' })).toBeVisible();
  });
});

describe('the session', () => {
  beforeEach(resetClub);

  it('ends when the reader leaves', async () => {
    const { user } = renderApp();

    await user.click(await button('Sair da conta'));

    expect(await button('Criar conta e abrir estante')).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('warns when leaving did not work', async () => {
    server.use(http.post('/api/auth/logout', () => HttpResponse.error(), { once: true }));
    const { user } = renderApp();

    await user.click(await button('Sair da conta'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Você continua conectado.');

    await user.click(await button('Sair da conta'));
    expect(await button('Criar conta e abrir estante')).toBeVisible();
  });

  it('asks for a new login after expiring and continues from the same place', async () => {
    const { user, router } = renderApp('/estante');
    await screen.findByText('Dom Casmurro');

    club.user = null;
    const navigation = screen.getByRole('navigation', { name: 'Navegação principal' });
    await user.click(within(navigation).getByRole('link', { name: 'Adicionar livro' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Sua sessão expirou.');
    await user.type(screen.getByLabelText('E-mail'), 'ana@example.com');
    await user.type(screen.getByLabelText('Senha'), PASSWORD);
    await user.click(await button('Entrar na estante'));
    expect(await screen.findByText('Iracema')).toBeVisible();
    expect(router.state.location.pathname).toBe('/adicionar-livro');
  });

  it('tries again when the server does not answer', async () => {
    server.use(http.get('/api/auth/session', () => HttpResponse.error(), { once: true }));
    const { user } = renderApp();

    await user.click(await button('Tentar novamente'));

    expect(await shelf()).toBeVisible();
  });
});
