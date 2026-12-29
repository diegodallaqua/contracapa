import { screen, waitFor, within } from '@testing-library/react';
import { delay, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { apiError, club, UPLOADED_COVER } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { setScreen } from '../support/screen-size';
import { server } from '../support/server';

const addButton = (title: string) => screen.findByRole('button', { name: `Adicionar ${title}` });
const searchField = () => screen.findByLabelText('Buscar por título ou autor');
const titles = () => club.readings.map(({ book }) => book.title);

describe('adding a book of the catalog', () => {
  it('asks for the pages of the edition before putting it on the shelf', async () => {
    const { user } = renderApp('/adicionar-livro');

    await user.click(await addButton('Iracema'));
    const dialog = within(screen.getByRole('dialog', { name: 'Confirmar sua edição' }));
    expect(dialog.getByLabelText('Total de páginas da minha edição')).toHaveValue(128);
    await user.clear(dialog.getByLabelText('Total de páginas da minha edição'));
    await user.type(dialog.getByLabelText('Total de páginas da minha edição'), '140');
    await user.click(dialog.getByRole('button', { name: 'Confirmar e adicionar' }));

    expect(
      await screen.findByText('"Iracema" (140 págs.) adicionado à sua estante.'),
    ).toBeVisible();
    await user.click(screen.getByRole('link', { name: 'Ver estante' }));
    expect(await screen.findByText('Pág. 1 de 140')).toBeVisible();
  });

  it('refuses an edition without pages', async () => {
    const { user } = renderApp('/adicionar-livro');

    await user.click(await addButton('Iracema'));
    await user.clear(screen.getByLabelText('Total de páginas da minha edição'));
    await user.click(screen.getByRole('button', { name: 'Confirmar e adicionar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Informe o total de páginas');
    expect(titles()).toEqual(['Dom Casmurro']);
  });

  it('warns about a book that is already on the shelf', async () => {
    const { user } = renderApp('/adicionar-livro');

    await user.click(await addButton('Dom Casmurro'));
    await user.click(screen.getByRole('button', { name: 'Confirmar e adicionar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este livro já está na sua estante.',
    );
  });
});

describe('searching', () => {
  it('completes the catalog with the Open Library', async () => {
    const { user } = renderApp('/adicionar-livro');

    await user.type(await searchField(), 'senhora');
    expect(
      await screen.findByRole('heading', { name: 'Mais resultados na Open Library' }),
    ).toBeVisible();
    expect(screen.queryByText('Iracema')).not.toBeInTheDocument();
    await user.click(await addButton('Senhora'));
    await user.click(screen.getByRole('button', { name: 'Confirmar e adicionar' }));

    await waitFor(() => expect(titles()).toEqual(['Dom Casmurro', 'Senhora']));
  });

  it('points to the manual form when nothing is found', async () => {
    const { user } = renderApp('/adicionar-livro');

    await user.type(await searchField(), 'livro que ninguém conhece');

    expect(await screen.findByText(/Nenhum livro encontrado na busca\./)).toBeVisible();
  });

  it('keeps the catalog when the Open Library is unavailable', async () => {
    server.use(
      http.get('/api/books/open-library', () =>
        apiError(503, 'OPEN_LIBRARY_UNAVAILABLE', 'A Open Library não respondeu.'),
      ),
    );
    const { user } = renderApp('/adicionar-livro');

    await user.type(await searchField(), 'iracema');

    expect(await screen.findByRole('alert')).toHaveTextContent('A Open Library não respondeu.');
    expect(await addButton('Iracema')).toBeVisible();
  });

  it('says that it is loading', async () => {
    server.use(http.get('/api/books', () => delay('infinite')));
    renderApp('/adicionar-livro');

    expect(await screen.findByText('Carregando o catálogo…')).toBeInTheDocument();
  });

  it('explains a failure and tries again', async () => {
    server.use(
      http.get('/api/books', () => apiError(500, 'INTERNAL_ERROR', 'O servidor falhou.'), {
        once: true,
      }),
    );
    const { user } = renderApp('/adicionar-livro');

    expect(await screen.findByRole('alert')).toHaveTextContent('O servidor falhou.');
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await addButton('Iracema')).toBeVisible();
  });
});

describe('registering a book manually', () => {
  const photo = new File(['capa'], 'capa.jpg', { type: 'image/jpeg' });

  async function fillForm(user: ReturnType<typeof renderApp>['user']) {
    await user.type(await screen.findByLabelText('Título do livro'), 'Úrsula');
    await user.type(screen.getByLabelText('Autor'), 'Maria Firmina dos Reis');
    await user.type(screen.getByLabelText('Total de páginas da edição'), '220');
  }

  it('opens on request on phones', async () => {
    const { user } = renderApp('/adicionar-livro');
    const toggle = await screen.findByRole('button', { name: 'Cadastrar manualmente' });
    expect(screen.queryByLabelText('Título do livro')).not.toBeInTheDocument();

    await user.click(toggle);
    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Adicionar à estante' }));

    expect(await screen.findByText(/"Úrsula" \(220 págs\.\) adicionado/)).toBeVisible();
    expect(screen.queryByLabelText('Título do livro')).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it('is always visible on the desktop and starts over after each book', async () => {
    setScreen('desktop');
    const { user } = renderApp('/adicionar-livro');

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Cadastrar e adicionar' }));

    expect(await screen.findByText(/"Úrsula" \(220 págs\.\) adicionado/)).toBeVisible();
    expect(screen.getByLabelText('Título do livro')).toHaveValue('');
    expect(titles()).toEqual(['Dom Casmurro', 'Úrsula']);
  });

  it('sends the chosen cover together with the book', async () => {
    setScreen('desktop');
    const { user } = renderApp('/adicionar-livro');

    await fillForm(user);
    await user.upload(screen.getByLabelText(/^Capa/), photo);
    await user.click(screen.getByRole('button', { name: 'Cadastrar e adicionar' }));

    expect(await screen.findByText(/"Úrsula" \(220 págs\.\) adicionado/)).toBeVisible();
    expect(club.books.at(-1)).toMatchObject({ title: 'Úrsula', coverUrl: UPLOADED_COVER });
    expect(screen.getByText('Escolher imagem')).toBeVisible();
  });

  it('keeps the data when the cover cannot be saved, so the book can go without it', async () => {
    server.use(
      http.post('/api/books/covers', () =>
        apiError(503, 'COVER_STORAGE_UNAVAILABLE', 'Não foi possível guardar a capa agora.'),
      ),
    );
    setScreen('desktop');
    const { user } = renderApp('/adicionar-livro');

    await fillForm(user);
    await user.upload(screen.getByLabelText(/^Capa/), photo);
    await user.click(screen.getByRole('button', { name: 'Cadastrar e adicionar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível guardar a capa');
    expect(titles()).toEqual(['Dom Casmurro']);

    await user.click(screen.getByRole('button', { name: 'Remover capa' }));
    await user.click(screen.getByRole('button', { name: 'Cadastrar e adicionar' }));

    expect(await screen.findByText(/"Úrsula" \(220 págs\.\) adicionado/)).toBeVisible();
    expect(club.books.at(-1)).toMatchObject({ coverUrl: null });
  });

  it('asks for the missing data', async () => {
    setScreen('desktop');
    const { user } = renderApp('/adicionar-livro');

    await user.type(await screen.findByLabelText('Título do livro'), 'Úrsula');
    await user.click(screen.getByRole('button', { name: 'Cadastrar e adicionar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Informe o autor do livro.');
    expect(screen.getByLabelText('Autor')).toHaveFocus();
  });
});
