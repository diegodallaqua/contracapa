import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { club, reader } from '../support/fake-api';
import { renderApp } from '../support/render-app';

const shelf = () => screen.findByRole('heading', { name: 'Minha estante' });

beforeEach(() => {
  club.user = null;
});

describe('the story of the club', () => {
  it('opens at the end of the first page', async () => {
    const { user, router } = renderApp();

    await user.click(await screen.findByRole('link', { name: 'Entenda o porquê' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'A história por trás do Contracapa' }),
    ).toBeVisible();
    expect(router.state.location.pathname).toBe('/historia');
  });

  it('is told in five numbered pages', async () => {
    renderApp('/historia');

    const pages = (await screen.findAllByText(/^pág\. \d de 5$/)).map((page) =>
      page.closest('article'),
    );

    expect(pages).toHaveLength(5);
    expect(pages[0]).toHaveTextContent('o spoiler veio antes mesmo da leitura começar.');
    expect(pages[4]).toHaveTextContent('A conversa espera por você.');
  });

  it('keeps the spoiler of the review locked', async () => {
    renderApp('/historia');

    const title = await screen.findByText('O que a resenha contou');

    expect(within(title.closest('article')!).queryByRole('button')).not.toBeInTheDocument();
    expect(title.closest('article')).toHaveTextContent('Este não será liberado');
  });

  it('invites the visitor to create an account', async () => {
    const { user } = renderApp('/historia');

    await user.click(await screen.findByRole('link', { name: 'Criar minha conta' }));

    expect(await screen.findByRole('tab', { name: 'Criar conta' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('leads from the last page to the demonstration', async () => {
    const { user } = renderApp('/historia');

    await user.click(
      await screen.findByRole('button', { name: 'Explorar estante de demonstração' }),
    );

    expect(await shelf()).toBeVisible();
  });

  it('leads who is signed in back to the shelf', async () => {
    club.user = reader;
    const { user } = renderApp('/historia');

    await user.click(await screen.findByRole('link', { name: 'Voltar para minha estante' }));

    expect(await shelf()).toBeVisible();
  });
});

describe('the book that tells it', () => {
  const STEP = 500;
  const openPage = () =>
    Number(document.querySelector<HTMLElement>('.open-book')!.style.getPropertyValue('--page'));

  // jsdom has no layout, so the steps get a height and going to one of them scrolls the page.
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      height: STEP,
    } as DOMRect);
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      scrollPage(STEP * [...this.parentElement!.children].indexOf(this));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.scrollY = 0;
  });

  function scrollPage(position: number) {
    window.scrollY = position;
    fireEvent.scroll(window);
  }

  it('opens closed and follows the scroll', async () => {
    renderApp('/historia');
    await screen.findByText('Role para abrir');
    expect(openPage()).toBe(0);

    scrollPage(STEP / 2);
    expect(openPage()).toBe(0.5);

    scrollPage(STEP * 20);
    expect(openPage()).toBe(6);
  });

  it('turns one leaf at a time with the mouse wheel', async () => {
    renderApp('/historia');
    await screen.findByText('Role para abrir');

    fireEvent.wheel(window, { deltaY: 100 });
    fireEvent.wheel(window, { deltaY: 100 });

    expect(openPage()).toBe(1);
  });

  it('shows the last page to who reaches its links with the keyboard', async () => {
    renderApp('/historia');
    const link = await screen.findByRole('link', { name: 'Criar minha conta' });

    fireEvent.focus(link);

    expect(openPage()).toBe(6);
  });
});
