import { fireEvent, screen, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { apiError, club } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { setScreen } from '../support/screen-size';
import { server } from '../support/server';

const updateButton = () =>
  screen.findByRole('button', { name: 'Atualizar progresso em Dom Casmurro' });
const pageField = () => screen.getByLabelText('Página atual');
const bookmark = () => screen.getByRole('slider', { name: 'Marcador de página' });

describe('the shelf', () => {
  it('shows each book with the progress of the reader', async () => {
    renderApp('/estante');

    expect(await screen.findByRole('heading', { name: 'Dom Casmurro' })).toBeVisible();
    expect(screen.getByText('Machado de Assis')).toBeVisible();
    expect(screen.getByText('Pág. 100 de 200')).toBeVisible();
    expect(screen.getByRole('progressbar', { name: 'Progresso em Dom Casmurro' })).toHaveAttribute(
      'aria-valuenow',
      '50',
    );
  });

  it('leads to the discussions of each book', async () => {
    const { user, router } = renderApp('/estante');

    await user.click(await screen.findByRole('link', { name: 'Abrir discussões de Dom Casmurro' }));

    expect(router.state.location.pathname).toBe('/estante/10');
  });

  it('says that it is loading', async () => {
    server.use(http.get('/api/readings', () => delay('infinite')));
    renderApp('/estante');

    expect(await screen.findByText('Carregando sua estante…')).toBeInTheDocument();
  });

  it('invites to add the first book when it is empty', async () => {
    club.readings = [];
    const { user, router } = renderApp('/estante');
    const invitation = await screen.findByRole('link', { name: 'Escolher meu primeiro livro' });
    expect(within(screen.getByRole('main')).getAllByRole('link')).toEqual([invitation]);

    await user.click(invitation);

    expect(router.state.location.pathname).toBe('/adicionar-livro');
  });

  it('explains a failure and tries again', async () => {
    server.use(
      http.get('/api/readings', () => apiError(500, 'INTERNAL_ERROR', 'O servidor falhou.'), {
        once: true,
      }),
    );
    const { user } = renderApp('/estante');

    expect(await screen.findByRole('alert')).toHaveTextContent('O servidor falhou.');
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByRole('heading', { name: 'Dom Casmurro' })).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('simulates an empty shelf only in the demonstration', async () => {
    const { user } = renderApp('/estante');
    await updateButton();
    expect(screen.queryByRole('button', { name: /Simular/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sair da conta' }));
    await user.click(await screen.findByRole('button', { name: /demonstração/ }));
    await user.click(await screen.findByRole('button', { name: 'Simular estante vazia' }));

    expect(screen.getByText('Sua estante ainda está vazia')).toBeVisible();
  });
});

describe('updating the progress', () => {
  it('saves the new page and moves the bar', async () => {
    const { user } = renderApp('/estante');

    await user.click(await updateButton());
    expect(screen.getByRole('dialog', { name: 'Atualizar progresso' })).toBeVisible();
    await user.clear(pageField());
    await user.type(pageField(), '150');
    await user.click(screen.getByRole('button', { name: 'Salvar página' }));

    expect(await screen.findByText('Pág. 150 de 200')).toBeVisible();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '75');
    expect(screen.getByRole('status')).toHaveTextContent('progresso salvo na página 150');
    expect(screen.getByText('Progresso salvo')).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(club.readings[0]?.currentPage).toBe(150);

    await user.click(await updateButton());
    expect(screen.queryByText('Progresso salvo')).not.toBeInTheDocument();
  });

  it('can be done by dragging the bookmark', async () => {
    const { user } = renderApp('/estante');

    await user.click(await updateButton());
    fireEvent.change(bookmark(), { target: { value: '120' } });
    expect(pageField()).toHaveValue(120);
    expect(bookmark()).toHaveAttribute('aria-valuetext', 'Página 120 de 200');
    await user.click(screen.getByRole('button', { name: 'Salvar página' }));

    expect(await screen.findByText('Pág. 120 de 200')).toBeVisible();
  });

  it('keeps the bookmark in the book, whatever is typed', async () => {
    const { user } = renderApp('/estante');
    await user.click(await updateButton());

    await user.clear(pageField());
    expect(bookmark()).toHaveValue('1');
    await user.type(pageField(), '999');
    expect(bookmark()).toHaveValue('200');
  });

  it('starts at the bookmark on phones, where a field would bring the keyboard', async () => {
    const { user } = renderApp('/estante');
    await user.click(await updateButton());

    expect(bookmark()).toHaveFocus();
  });

  it('starts at the field on the desktop, where typing is faster', async () => {
    setScreen('desktop');
    const { user } = renderApp('/estante');
    await user.click(await updateButton());

    expect(pageField()).toHaveFocus();
  });

  it('shows what was saved even if the window is closed before the answer', async () => {
    let answer!: () => void;
    const waiting = new Promise<void>((resolve) => (answer = resolve));
    server.use(
      http.patch('/api/readings/:id', async () => {
        await waiting;
        return HttpResponse.json({ ...club.readings[0], currentPage: 180 });
      }),
    );
    const { user } = renderApp('/estante');

    await user.click(await updateButton());
    await user.click(screen.getByRole('button', { name: 'Salvar página' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    answer();

    expect(await screen.findByText('Pág. 180 de 200')).toBeVisible();
  });

  it.each(['', '0', '201', '10.5'])('refuses "%s" as a page', async (page) => {
    const { user } = renderApp('/estante');

    await user.click(await updateButton());
    await user.clear(pageField());
    if (page) await user.type(pageField(), page);
    await user.click(screen.getByRole('button', { name: 'Salvar página' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Informe uma página válida entre 1 e 200 para esta edição.',
    );
    expect(pageField()).toBeInvalid();
    expect(club.readings[0]?.currentPage).toBe(100);
  });

  it('keeps the window open when the server does not answer', async () => {
    server.use(http.patch('/api/readings/:id', () => HttpResponse.error()));
    const { user } = renderApp('/estante');

    await user.click(await updateButton());
    await user.click(screen.getByRole('button', { name: 'Salvar página' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Confira sua conexão');
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('changes nothing when it is cancelled', async () => {
    const { user } = renderApp('/estante');

    await user.click(await updateButton());
    await user.type(pageField(), '9');
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Pág. 100 de 200')).toBeVisible();
  });
});
