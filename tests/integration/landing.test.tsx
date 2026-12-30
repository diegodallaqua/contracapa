import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { club, PASSWORD, reader } from '../support/fake-api';
import { renderApp } from '../support/render-app';
import { setScreen } from '../support/screen-size';
import { scrollPast } from '../support/scroll';
import { server } from '../support/server';

const headline = () =>
  screen.findByRole('heading', { level: 1, name: /Converse sobre o livro sem medo/ });
const slowSession = http.get('/api/auth/session', async () => {
  await delay('infinite');
  return HttpResponse.json({ user: null, csrfToken: null });
});

beforeEach(() => {
  club.user = null;
});

describe('the first page', () => {
  it.each(['phone', 'desktop'] as const)('presents the club on the %s', async (size) => {
    setScreen(size);
    renderApp();

    expect(await headline()).toBeVisible();
    expect(screen.getByRole('button', { name: 'Explorar estante de demonstração' })).toBeVisible();
    expect(document.title).toBe('Clube do livro à prova de spoiler - Contracapa');
  });

  it('leads who is signed in to the shelf', async () => {
    club.user = reader;
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Minha estante' })).toBeVisible();
  });

  it('opens even when the server does not answer', async () => {
    server.use(http.get('/api/auth/session', () => HttpResponse.error()));
    renderApp();

    expect(await headline()).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('accepts a login while the server is still waking up', async () => {
    server.use(slowSession);
    const { user } = renderApp();

    await user.click(await screen.findByRole('link', { name: 'Entrar' }));
    await user.type(await screen.findByLabelText('E-mail'), 'ana@example.com');
    await user.type(screen.getByLabelText('Senha'), PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Entrar na estante' }));

    expect(await screen.findByRole('heading', { name: 'Minha estante' })).toBeVisible();
  });

  it('does not appear for a moment to who was already signed in', async () => {
    club.user = reader;
    renderApp();
    await screen.findByRole('heading', { name: 'Minha estante' });
    cleanup();

    server.use(slowSession);
    renderApp();

    expect(await screen.findByText('Abrindo o Contracapa…')).toBeVisible();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});

describe('the way in', () => {
  it.each(['Entrar', 'Criar conta'])('opens "%s" from the header', async (name) => {
    const { user, router } = renderApp();

    await user.click(await screen.findByRole('link', { name }));

    expect(await screen.findByRole('tab', { name })).toHaveAttribute('aria-selected', 'true');
    expect(router.state.location.pathname).toBe('/entrar');
  });
});

describe('the wall of covers', () => {
  it('stops when the visitor asks', async () => {
    const { user } = renderApp();
    const states = () =>
      [...document.querySelectorAll<HTMLElement>('.animate-climb')].map(
        ({ style }) => style.animationPlayState,
      );

    await user.click(await screen.findByRole('button', { name: 'Parar as capas' }));
    expect(new Set(states())).toEqual(new Set(['paused']));

    await user.click(screen.getByRole('button', { name: 'Mover as capas' }));
    expect(new Set(states())).toEqual(new Set(['running']));
  });

  it('rests while nobody can see it', async () => {
    renderApp();
    await headline();
    const column = document.querySelector<HTMLElement>('.animate-climb')!;
    expect(column.style.animationPlayState).toBe('running');

    scrollPast(column);

    expect(column.style.animationPlayState).toBe('paused');
  });
});

describe('the book to try', () => {
  it('opens the discussion as the visitor goes through it', async () => {
    renderApp();
    const slider = await screen.findByRole('slider', { name: 'Página atual' });
    const comments = within(screen.getByRole('list', { name: 'Comentários de exemplo' }));
    const locked = () => comments.queryAllByText('Continue lendo para liberar');

    expect(comments.getByText('Rafael')).toBeVisible();
    expect(comments.queryByText('Beatriz')).not.toBeInTheDocument();
    expect(locked()).toHaveLength(2);

    fireEvent.change(slider, { target: { value: '148' } });
    expect(comments.getByText('Beatriz')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('3 liberados · 1 bloqueado');

    fireEvent.change(slider, { target: { value: '1' } });
    expect(locked()).toHaveLength(4);
  });
});
