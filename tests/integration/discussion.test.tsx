import { screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { connectionFails, openConnections, serverSays } from '../support/event-source';
import { apiError, club, comment } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { server } from '../support/server';

const LOCKED = 'Continue lendo para liberar';
const BOOK = '/estante/10';

const discussion = () => screen.findByRole('region', { name: 'Comentários do clube' });
const button = (name: string) => screen.findByRole('button', { name });

const isBefore = (first: Element, second: Element) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

async function advanceTo(user: ReturnType<typeof renderApp>['user'], page: number) {
  await user.click(await button('Atualizar progresso'));
  await user.clear(screen.getByLabelText('Página atual'));
  await user.type(screen.getByLabelText('Página atual'), String(page));
  await user.click(await button('Salvar página'));
}

describe('the discussion of a book', () => {
  it('shows only the comments up to the page of the reader', async () => {
    renderApp(BOOK);

    expect(await screen.findByText('Bentinho exagera.')).toBeVisible();
    expect(screen.getByText('Exatamente na página em que estou.')).toBeVisible();
    expect(screen.getByText('2 liberados · 1 bloqueado')).toBeVisible();
    expect(screen.getAllByText(LOCKED)).toHaveLength(1);
    expect(document.body).not.toHaveTextContent('Leitor da página 101');
    expect(document.body).not.toHaveTextContent('Segredo da página seguinte.');
  });

  it('unlocks comments as the reader advances', async () => {
    const { user } = renderApp(BOOK);

    await advanceTo(user, 101);

    expect(await screen.findByText('Segredo da página seguinte.')).toBeVisible();
    expect(screen.queryByText(LOCKED)).not.toBeInTheDocument();
    expect(screen.getByText('Meu progresso: pág. 101 de 200')).toBeVisible();
    expect(screen.getByText('Progresso salvo na página 101.')).toBeInTheDocument();
  });

  it('shows where the comments that have just been unlocked begin', async () => {
    club.comments.push(comment(102, 'Mais um segredo.'), comment(180, 'Segredo do fim.'));
    const { user } = renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');
    expect(screen.queryByText(/comentários? liberados?$/)).not.toBeInTheDocument();

    await advanceTo(user, 102);

    const mark = await screen.findByText('2 comentários liberados');
    expect(isBefore(screen.getByText('Exatamente na página em que estou.'), mark)).toBe(true);
    expect(isBefore(mark, screen.getByText('Segredo da página seguinte.'))).toBe(true);

    await advanceTo(user, 180);

    expect(await screen.findByText('1 comentário liberado')).toBeVisible();
    expect(screen.queryByText('2 comentários liberados')).not.toBeInTheDocument();
  });

  it('separates what the reader has read from what is ahead', async () => {
    club.comments.push(comment(150, 'Escrevi antes da hora.', { isOwn: true }));
    renderApp(BOOK);

    const mark = await screen.findByText('Você está na pág. 100');

    expect(isBefore(screen.getByText('Exatamente na página em que estou.'), mark)).toBe(true);
    expect(isBefore(mark, screen.getByText('Escrevi antes da hora.'))).toBe(true);
    expect(isBefore(mark, screen.getByText(LOCKED))).toBe(true);
  });

  it('summarizes a long list of locked comments', async () => {
    club.comments = Array.from({ length: 8 }, (_, index) => comment(150 + index, 'Segredo'));
    renderApp(BOOK);

    expect(await screen.findAllByText(LOCKED)).toHaveLength(5);
    expect(screen.getByText('E mais 3 comentários bloqueados.')).toBeVisible();
  });

  it('invites to write when nobody has commented', async () => {
    club.comments = [];
    const { user } = renderApp(BOOK);

    expect(await screen.findByText('Ninguém comentou este livro ainda')).toBeVisible();
    await user.click(await button('Escrever o primeiro comentário'));
    expect(screen.getByRole('dialog', { name: 'Novo comentário' })).toBeVisible();
  });

  it('says that it is loading', async () => {
    server.use(http.get('/api/readings/:id/comments', () => delay('infinite')));
    renderApp(BOOK);

    expect(await screen.findByText('Carregando os comentários…')).toBeVisible();
  });

  it('explains a failure and tries again', async () => {
    server.use(http.get('/api/readings/:id/comments', () => HttpResponse.error(), { once: true }));
    const { user } = renderApp(BOOK);

    await user.click(await button('Tentar novamente'));

    expect(await screen.findByText('Bentinho exagera.')).toBeVisible();
  });

  it('says when the book is not on the shelf', async () => {
    renderApp('/estante/999');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este livro não está na sua estante.',
    );
  });
});

describe('the review of a book', () => {
  it('comes before the comments and is not counted as one of them', async () => {
    club.review = { text: 'Um marido conta a própria história.' };
    renderApp(BOOK);

    const review = await screen.findByText('Um marido conta a própria história.');

    expect(screen.getByRole('heading', { name: 'Resenha escrita por IA' })).toBeVisible();
    expect(isBefore(review, screen.getByText('Bentinho exagera.'))).toBe(true);
    expect(screen.getByText('2 liberados · 1 bloqueado')).toBeVisible();
  });

  it('is there even when nobody has commented', async () => {
    club.review = { text: 'Um marido conta a própria história.' };
    club.comments = [];
    renderApp(BOOK);

    expect(await screen.findByText('Um marido conta a própria história.')).toBeVisible();
    expect(screen.getByText('Ninguém comentou este livro ainda')).toBeVisible();
  });

  it('leaves no trace while the book has none', async () => {
    renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');

    expect(screen.queryByText('Resenha escrita por IA')).not.toBeInTheDocument();
  });
});

describe('real time', () => {
  /** Somebody else changes the discussion, and the API tells who has the book open. */
  function changeElsewhere(change: () => void) {
    change();
    serverSays('changed');
  }

  it('shows what another reader has just written, without any action', async () => {
    renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');

    changeElsewhere(() => club.comments.splice(1, 0, comment(80, 'Escrito agora mesmo.')));

    expect(await screen.findByText('Escrito agora mesmo.')).toBeVisible();
    expect(screen.getByText('3 liberados · 1 bloqueado')).toBeVisible();
    expect(screen.queryByText('1 comentário liberado')).not.toBeInTheDocument();
  });

  it('only counts what is ahead of the reader', async () => {
    renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');

    changeElsewhere(() => club.comments.push(comment(150, 'Segredo do fim.')));

    expect(await screen.findByText('2 liberados · 2 bloqueados')).toBeVisible();
    expect(document.body).not.toHaveTextContent('Segredo do fim.');
    expect(document.body).not.toHaveTextContent('Leitor da página 150');
  });

  it('takes out what has been deleted', async () => {
    renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');

    changeElsewhere(() => club.comments.shift());

    expect(await screen.findByText('1 liberado · 1 bloqueado')).toBeVisible();
    expect(screen.queryByText('Bentinho exagera.')).not.toBeInTheDocument();
  });

  it('shows the review as soon as it is written, and takes it out when it is hidden', async () => {
    renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');

    changeElsewhere(() => (club.review = { text: 'Um marido conta a própria história.' }));
    expect(await screen.findByText('Um marido conta a própria história.')).toBeVisible();

    changeElsewhere(() => (club.review = null));
    await waitFor(() =>
      expect(screen.queryByText('Resenha escrita por IA')).not.toBeInTheDocument(),
    );
  });

  it('keeps the discussion and what is being written when the update fails', async () => {
    const { user } = renderApp(BOOK);
    await user.click(await button('Novo comentário'));
    await user.type(screen.getByLabelText('Comentário'), 'Ainda escrevendo');
    let attempts = 0;
    server.use(
      http.get('/api/readings/:id/comments', () => {
        attempts += 1;
        return HttpResponse.error();
      }),
    );

    serverSays('changed');

    await waitFor(() => expect(attempts).toBe(1));
    expect(screen.getByText('Bentinho exagera.')).toBeInTheDocument();
    expect(screen.getByLabelText('Comentário')).toHaveValue('Ainda escrevendo');
  });

  it('asks to sign in again when the session has ended', async () => {
    renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');

    club.user = null;
    connectionFails();

    expect(await screen.findByRole('alert')).toHaveTextContent('Sua sessão expirou.');
    expect(openConnections()).toHaveLength(0);
  });
});

describe('publishing a comment', () => {
  it('starts at the current page and shows the comment right away', async () => {
    const { user } = renderApp(BOOK);

    await user.click(await button('Novo comentário'));
    expect(screen.getByLabelText('Página de referência')).toHaveValue(100);
    await user.type(screen.getByLabelText('Comentário'), 'Capitu merecia ser ouvida.');
    await user.click(await button('Publicar comentário'));

    expect(await screen.findByText('Comentário publicado.')).toBeVisible();
    const region = within(await discussion());
    expect(await region.findByText('Capitu merecia ser ouvida.')).toBeVisible();
    expect(region.getByRole('heading', { name: 'Ana Souza' })).toBeVisible();
    expect(region.getByText('Agora')).toBeVisible();

    await user.click(await button('Novo comentário'));
    expect(screen.queryByText('Comentário publicado.')).not.toBeInTheDocument();
  });

  it('needs a text and a page of the edition', async () => {
    const { user } = renderApp(BOOK);

    await user.click(await button('Novo comentário'));
    await user.type(screen.getByLabelText('Comentário'), '   ');
    await user.click(await button('Publicar comentário'));
    expect(screen.getByRole('alert')).toHaveTextContent('Escreva seu comentário');

    await user.type(screen.getByLabelText('Página de referência'), '0');
    await user.click(await button('Publicar comentário'));
    expect(screen.getByRole('alert')).toHaveTextContent('Informe uma página válida entre 1 e 200.');
    expect(club.comments).toHaveLength(3);
  });

  it('keeps the text when the server refuses it', async () => {
    server.use(
      http.post('/api/readings/:id/comments', () =>
        apiError(400, 'VALIDATION_ERROR', 'Confira os dados.', { text: 'Texto inválido.' }),
      ),
    );
    const { user } = renderApp(BOOK);

    await user.click(await button('Novo comentário'));
    await user.type(screen.getByLabelText('Comentário'), 'Meu texto');
    await user.click(await button('Publicar comentário'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Texto inválido.');
    expect(screen.getByLabelText('Comentário')).toHaveValue('Meu texto');
    expect(screen.getByLabelText('Comentário')).toHaveFocus();
  });
});

describe('the comments of the reader', () => {
  it('can be edited', async () => {
    club.comments = [comment(20, 'Primeira versão.', { isOwn: true, authorName: 'Ana Souza' })];
    const { user } = renderApp(BOOK);

    await user.click(await button('Editar meu comentário'));
    expect(screen.getByLabelText('Página de referência')).toHaveValue(20);
    await user.clear(screen.getByLabelText('Comentário'));
    await user.type(screen.getByLabelText('Comentário'), 'Segunda versão.');
    await user.click(await button('Salvar comentário'));

    expect(await screen.findByText('Comentário atualizado.')).toBeVisible();
    expect(await screen.findByText('Segunda versão.')).toBeVisible();
    expect(screen.queryByText('Primeira versão.')).not.toBeInTheDocument();
  });

  it('are deleted only after a confirmation', async () => {
    club.comments = [comment(20, 'Mudei de ideia.', { isOwn: true })];
    const { user } = renderApp(BOOK);

    await user.click(await button('Excluir meu comentário'));
    await user.click(await button('Cancelar'));
    expect(club.comments).toHaveLength(1);

    await user.click(await button('Excluir meu comentário'));
    await user.click(await button('Excluir comentário'));

    expect(await screen.findByText('Comentário excluído.')).toBeVisible();
    expect(await screen.findByText('Ninguém comentou este livro ainda')).toBeVisible();
  });

  it('are the only ones that can be changed', async () => {
    renderApp(BOOK);
    await screen.findByText('Bentinho exagera.');

    expect(screen.queryByRole('button', { name: /Editar|Excluir/ })).not.toBeInTheDocument();
  });
});

describe('reporting a spoiler', () => {
  const report = () => button('Denunciar spoiler no comentário de Leitor da página 50');

  it('hides the comment after a confirmation', async () => {
    const { user } = renderApp(BOOK);

    await user.click(await report());
    expect(screen.getByRole('alertdialog', { name: 'Denunciar spoiler?' })).toBeVisible();
    await user.click(await button('Confirmar denúncia'));

    expect(await screen.findByText(/^Denúncia registrada\./)).toBeVisible();
    expect(await screen.findByText('1 liberado · 1 bloqueado')).toBeVisible();
    expect(screen.queryByText('Bentinho exagera.')).not.toBeInTheDocument();
  });

  it('explains why it was not accepted', async () => {
    server.use(
      http.post('/api/comments/:id/reports', () =>
        apiError(409, 'ALREADY_REPORTED', 'Você já denunciou este comentário.'),
      ),
    );
    const { user } = renderApp(BOOK);

    await user.click(await report());
    await user.click(await button('Confirmar denúncia'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Você já denunciou este comentário.',
    );
    expect(screen.getByText('Bentinho exagera.')).toBeVisible();
  });
});
