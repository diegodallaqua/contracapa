import { screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { admin, createFakeAdminApi } from '../support/fake-admin-api';
import { club, comment } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { server } from '../support/server';

/** Names, roles and relations. Colors need a real browser, so they are not checked here. */
async function findProblems() {
  const { violations } = await axe.run(document.body, {
    rules: { 'color-contrast': { enabled: false } },
  });
  return violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join('\n')}`);
}

// axe draws text to find icon fonts, which the site does not have and jsdom cannot draw.
HTMLCanvasElement.prototype.getContext = () => null;

const click = async (user: ReturnType<typeof renderApp>['user'], name: string) =>
  user.click(await screen.findByRole('button', { name }));

describe('accessibility', () => {
  it.each([
    { name: 'first page', path: '/', heading: /Converse sobre o livro/ },
    { name: 'story', path: '/historia', heading: 'A história por trás do Contracapa' },
  ])('of the $name', async ({ path, heading }) => {
    club.user = null;
    renderApp(path);
    await screen.findByRole('heading', { level: 1, name: heading });

    expect(await findProblems()).toEqual([]);
  });

  it('of the login and its errors', async () => {
    club.user = null;
    const { user } = renderApp('/entrar');
    await click(user, 'Entrar na estante');

    expect(await findProblems()).toEqual([]);
  });

  it('of the shelf and its window', async () => {
    const { user } = renderApp('/estante');
    await screen.findByRole('heading', { name: 'Dom Casmurro' });
    expect(await findProblems()).toEqual([]);

    await click(user, 'Atualizar progresso em Dom Casmurro');
    expect(await findProblems()).toEqual([]);
  });

  it('of the search for books and the manual form', async () => {
    const { user } = renderApp('/adicionar-livro');
    await screen.findByRole('heading', { name: 'Iracema' });
    await click(user, 'Cadastrar manualmente');

    expect(await findProblems()).toEqual([]);
  });

  it('of the discussion and its windows', async () => {
    club.comments.push(comment(10, 'Meu comentário.', { isOwn: true }));
    club.review = { text: 'Um marido conta a própria história.' };
    const { user } = renderApp('/estante/10');
    await screen.findByText('Bentinho exagera.');
    expect(await findProblems()).toEqual([]);

    await click(user, 'Novo comentário');
    expect(await findProblems()).toEqual([]);
    await click(user, 'Cancelar');

    await click(user, 'Excluir meu comentário');
    expect(await findProblems()).toEqual([]);
  });

  it('of the account', async () => {
    renderApp('/conta');
    await screen.findByRole('heading', { name: 'Minha conta' });

    expect(await findProblems()).toEqual([]);
  });

  it('of the review in the admin panel', async () => {
    club.user = admin;
    server.use(...createFakeAdminApi().handlers);
    const { user } = renderApp('/painel/livros');
    await click(user, 'Ver resenha de Dom Casmurro');
    await screen.findByText('Um marido conta a própria história.');

    expect(await findProblems()).toEqual([]);
  });

  it.each([
    { path: 'livros', create: 'Novo livro' },
    { path: 'comentarios', create: 'Novo comentário' },
    { path: 'usuarios', create: 'Novo usuário' },
  ])('of the $path in the admin panel', async ({ path, create }) => {
    club.user = admin;
    server.use(...createFakeAdminApi().handlers);
    const { user } = renderApp(`/painel/${path}`);
    await screen.findAllByRole('listitem');
    expect(await findProblems()).toEqual([]);

    await click(user, create);
    expect(await findProblems()).toEqual([]);
  });
});
