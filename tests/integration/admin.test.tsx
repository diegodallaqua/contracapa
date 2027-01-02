import { screen, waitFor, within } from '@testing-library/react';
import { http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { admin, createFakeAdminApi } from '../support/fake-admin-api';
import { apiError, club, domCasmurro, reader, UPLOADED_COVER } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { server } from '../support/server';

let panel: ReturnType<typeof createFakeAdminApi>;

const button = (name: string) => screen.findByRole('button', { name });
const items = () => screen.findAllByRole('listitem');

beforeEach(() => {
  club.user = admin;
  panel = createFakeAdminApi();
  server.use(...panel.handlers);
});

describe('the admin panel', () => {
  it('opens only for administrators', async () => {
    club.user = reader;
    const { router } = renderApp('/painel/usuarios');

    expect(await screen.findByRole('heading', { name: 'Minha estante' })).toBeVisible();
    expect(router.state.location.pathname).toBe('/estante');
    expect(screen.queryByRole('link', { name: 'Painel' })).not.toBeInTheDocument();
  });

  it('starts with the books and leads to the other lists', async () => {
    const { user } = renderApp('/estante');

    const [link] = await screen.findAllByRole('link', { name: 'Painel' });
    await user.click(link!);
    expect(await screen.findByRole('heading', { name: 'Iracema' })).toBeVisible();

    await user.click(screen.getByRole('link', { name: 'Usuários' }));
    expect(await screen.findByRole('heading', { name: 'Ana Souza' })).toBeVisible();
  });

  it('splits long lists into pages and goes back when the last one becomes empty', async () => {
    panel.books.length = 0;
    for (let id = 1; id <= 21; id += 1) {
      panel.books.push({ ...domCasmurro, id, title: `Livro ${id}` });
    }
    const { user } = renderApp('/painel/livros');

    expect(await items()).toHaveLength(20);
    await user.click(await button('Próxima'));
    expect(await screen.findByText('Página 2 de 2')).toBeVisible();
    expect(await items()).toHaveLength(1);

    await user.click(await button('Excluir Livro 21'));
    await user.click(await button('Excluir livro'));
    await waitFor(async () => expect(await items()).toHaveLength(20));
    expect(screen.queryByRole('button', { name: 'Próxima' })).not.toBeInTheDocument();
  });

  it('explains a failure and tries again', async () => {
    server.use(
      http.get('/api/admin/books', () => apiError(500, 'INTERNAL_ERROR', 'O servidor falhou.'), {
        once: true,
      }),
    );
    const { user } = renderApp('/painel/livros');

    expect(await screen.findByRole('alert')).toHaveTextContent('O servidor falhou.');
    await user.click(await button('Tentar novamente'));

    expect(await items()).toHaveLength(2);
  });
});

describe('managing books', () => {
  it('creates one, leaving unknown data empty', async () => {
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Novo livro'));
    await user.click(await button('Salvar livro'));
    expect(screen.getByRole('alert')).toHaveTextContent('Informe o título do livro.');
    await user.type(screen.getByLabelText('Título'), 'Úrsula');
    await user.click(await button('Salvar livro'));

    expect(await screen.findByText('"Úrsula" foi criado.')).toBeVisible();
    expect(await screen.findByRole('heading', { name: 'Úrsula' })).toBeVisible();
    expect(panel.books.at(-1)).toMatchObject({
      author: null,
      coverUrl: null,
      openLibraryId: null,
      suggestedNumberOfPages: null,
    });
  });

  it('edits the data of one', async () => {
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Editar Iracema'));
    const pages = screen.getByLabelText(/^Total de páginas/);
    expect(pages).toHaveValue(128);
    await user.clear(pages);
    await user.type(pages, '144');
    await user.click(await button('Salvar livro'));

    expect(await screen.findByText('144 páginas')).toBeVisible();
    expect(panel.books[1]).toMatchObject({ title: 'Iracema', suggestedNumberOfPages: 144 });
  });

  it('keeps, replaces or removes the cover of one', async () => {
    const { user } = renderApp('/painel/livros');
    const saved = () => panel.books[0]?.coverUrl;

    await user.click(await button('Editar Dom Casmurro'));
    await user.click(await button('Salvar livro'));
    expect(await screen.findByText('"Dom Casmurro" foi atualizado.')).toBeVisible();
    expect(saved()).toBe(domCasmurro.coverUrl);

    await user.click(await button('Editar Dom Casmurro'));
    const image = new File(['capa'], 'capa.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/^Capa/), image);
    await user.click(await button('Salvar livro'));
    await waitFor(() => expect(saved()).toBe(UPLOADED_COVER));

    await user.click(await button('Editar Dom Casmurro'));
    await user.click(await button('Remover capa'));
    await user.click(await button('Salvar livro'));
    await waitFor(() => expect(saved()).toBeNull());
  });

  it('deletes one after a confirmation', async () => {
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Excluir Iracema'));
    expect(screen.getByRole('alertdialog')).toHaveAccessibleDescription(/todas as estantes/);
    await user.click(await button('Excluir livro'));

    expect(await screen.findByText('"Iracema" foi excluído.')).toBeVisible();
    await waitFor(async () => expect(await items()).toHaveLength(1));
  });

  it('finds one by the search', async () => {
    const { user } = renderApp('/painel/livros');

    await user.type(await screen.findByLabelText('Buscar por título ou autor'), 'alencar');
    await waitFor(async () => expect(await items()).toHaveLength(1));

    await user.type(screen.getByLabelText('Buscar por título ou autor'), ' xyz');
    expect(await screen.findByText('Nenhum livro encontrado.')).toBeVisible();
  });
});

describe('managing reviews', () => {
  const dialog = () => within(screen.getByRole('dialog', { name: 'Resenha escrita por IA' }));

  it('shows what the LLM wrote and hides it from the readers', async () => {
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Ver resenha de Dom Casmurro'));
    expect(await dialog().findByText('Um marido conta a própria história.')).toBeVisible();
    expect(dialog().getByText(/^Publicada\./)).toBeVisible();
    expect(dialog().getByText('Modelo: modelo-de-teste')).toBeVisible();
    await user.click(await button('Ocultar resenha'));

    expect(await screen.findByText('A resenha de "Dom Casmurro" foi ocultada.')).toBeVisible();
    expect(panel.review.status).toBe('hidden');

    await user.click(await button('Ver resenha de Dom Casmurro'));
    expect(await dialog().findByText(/^Oculta\./)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Ocultar resenha' })).not.toBeInTheDocument();
  });

  it('asks for another one, which waits in the queue', async () => {
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Ver resenha de Iracema'));
    await user.click(await button('Gerar de novo'));
    expect(await screen.findByText('A resenha de "Iracema" voltou para a fila.')).toBeVisible();

    await user.click(await button('Ver resenha de Iracema'));
    expect(await dialog().findByText(/^Na fila para ser escrita\./)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Gerar de novo' })).not.toBeInTheDocument();
  });

  it('can try again a book that the LLM has given up', async () => {
    Object.assign(panel.review, { status: 'unavailable', text: null, llmModel: null });
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Ver resenha de Iracema'));
    expect(await dialog().findByText(/^Sem resenha\./)).toBeVisible();
    await user.click(await button('Gerar de novo'));

    await waitFor(() => expect(panel.review.status).toBe('pending'));
  });

  it('keeps the window open when something fails', async () => {
    server.use(
      http.delete('/api/admin/books/:id/review', () =>
        apiError(500, 'INTERNAL_ERROR', 'O servidor falhou.'),
      ),
    );
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Ver resenha de Dom Casmurro'));
    await user.click(await button('Ocultar resenha'));

    expect(await dialog().findByRole('alert')).toHaveTextContent('O servidor falhou.');
    expect(dialog().getByText('Um marido conta a própria história.')).toBeVisible();
  });

  it('explains why the review could not be loaded', async () => {
    server.use(
      http.get('/api/admin/books/:id/review', () =>
        apiError(404, 'BOOK_NOT_FOUND', 'Livro não encontrado.'),
      ),
    );
    const { user } = renderApp('/painel/livros');

    await user.click(await button('Ver resenha de Dom Casmurro'));

    expect(await dialog().findByRole('alert')).toHaveTextContent('Livro não encontrado.');
  });
});

describe('managing comments', () => {
  it('filters the reported ones and dismisses the reports', async () => {
    const { user } = renderApp('/painel/comentarios');
    expect(await items()).toHaveLength(2);

    await user.click(screen.getByLabelText('Só denunciados'));
    await waitFor(async () => expect(await items()).toHaveLength(1));
    expect(screen.getByText('2 denúncias')).toBeVisible();

    await user.click(await button('Descartar denúncias do comentário de Ana Souza'));
    await user.click(await button('Descartar denúncias'));

    expect(await screen.findByText('Denúncias descartadas.')).toBeVisible();
    expect(await screen.findByText('Nenhum comentário encontrado.')).toBeVisible();
  });

  it('creates one for a reader', async () => {
    const { user } = renderApp('/painel/comentarios');

    await user.click(await button('Novo comentário'));
    await user.click(await button('Criar comentário'));
    expect(screen.getByRole('alert')).toHaveTextContent('Escolha em qual estante');

    await user.selectOptions(screen.getByLabelText('Leitor e livro'), '10');
    await user.type(screen.getByLabelText('Página de referência'), '12');
    await user.type(screen.getByLabelText('Comentário'), 'Aviso da moderação.');
    await user.click(await button('Criar comentário'));

    expect(await screen.findByText('Aviso da moderação.')).toBeVisible();
    expect(panel.comments.at(-1)).toMatchObject({ readingId: 10, page: 12 });
  });

  it('edits and deletes any comment', async () => {
    panel.comments.length = 1;
    const { user } = renderApp('/painel/comentarios');

    await user.click(await button('Editar comentário de Ana Souza'));
    await user.type(screen.getByLabelText('Comentário'), ' Revisado.');
    await user.click(await button('Salvar comentário'));
    expect(await screen.findByText('Sem problemas. Revisado.')).toBeVisible();

    await user.click(await button('Excluir comentário de Ana Souza'));
    await user.click(await button('Excluir comentário'));
    expect(await screen.findByText('Nenhum comentário encontrado.')).toBeVisible();
  });
});

describe('managing users', () => {
  it('creates an administrator', async () => {
    const { user } = renderApp('/painel/usuarios');

    await user.click(await button('Novo usuário'));
    const dialog = within(screen.getByRole('dialog', { name: 'Novo usuário' }));
    await user.type(dialog.getByLabelText('Nome'), 'Caio Reis');
    await user.type(dialog.getByLabelText('E-mail'), 'caio@example.com');
    await user.type(dialog.getByLabelText('Senha'), 'uma senha boa');
    await user.selectOptions(dialog.getByLabelText('Tipo de usuário'), 'Administrador');
    await user.click(dialog.getByRole('button', { name: 'Criar usuário' }));

    expect(await screen.findByRole('heading', { name: 'Caio Reis' })).toBeVisible();
    expect(panel.users.at(-1)).toMatchObject({ email: 'caio@example.com', type: 'admin' });
  });

  it('keeps the password when it is left empty', async () => {
    const { user } = renderApp('/painel/usuarios');

    await user.click(await button('Editar Ana Souza'));
    await user.type(screen.getByLabelText('Nome'), ' Lima');
    await user.click(await button('Salvar usuário'));

    expect(await screen.findByRole('heading', { name: 'Ana Souza Lima' })).toBeVisible();
    expect(panel.users[1]).not.toHaveProperty('password');
  });

  it('updates the rest of the site when administrators change themselves', async () => {
    const { user } = renderApp('/painel/usuarios');

    await user.click(await button('Editar Rita Prado'));
    await user.type(screen.getByLabelText('Nome'), ' Alves');
    await user.click(await button('Salvar usuário'));

    expect(await screen.findByText('Conectado como Rita Prado Alves')).toBeVisible();
  });

  it('leaves the site when administrators delete themselves', async () => {
    const { user } = renderApp('/painel/usuarios');

    await user.click(await button('Excluir Rita Prado'));
    expect(screen.getByRole('alertdialog', { name: 'Excluir sua conta?' })).toBeVisible();
    await user.click(await button('Excluir usuário'));

    expect(await button('Entrar na estante')).toBeVisible();
  });
});
