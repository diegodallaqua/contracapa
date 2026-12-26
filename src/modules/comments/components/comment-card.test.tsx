import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Comment } from '../comments.api';
import { CommentCard } from './comment-card';

const comment: Comment = {
  id: 1,
  authorName: 'Rafael Nogueira',
  isOwn: false,
  page: 34,
  position: 0.129,
  text: 'Primeira linha.\nSegunda linha.',
  createdAt: '2026-10-12T12:00:00.000Z',
};

const renderCard = (changes: Partial<Comment> = {}) =>
  render(
    <CommentCard
      comment={{ ...comment, ...changes }}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      onReport={vi.fn()}
    />,
  );

describe('CommentCard', () => {
  it('shows who wrote it, when and how far into the book', () => {
    renderCard();

    expect(screen.getByRole('heading', { name: 'Rafael Nogueira' })).toBeInTheDocument();
    expect(screen.getByText('13% do livro')).toBeInTheDocument();
    expect(screen.getByText('12 out. 2026')).toBeInTheDocument();
  });

  it('lets others report it and only the author change it', () => {
    const { unmount } = renderCard();
    expect(screen.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'Denunciar',
    ]);
    unmount();

    renderCard({ isOwn: true });
    expect(screen.getAllByRole('button').map(({ textContent }) => textContent)).toEqual([
      'Editar',
      'Excluir',
    ]);
  });

  it('shows HTML as plain text', () => {
    renderCard({ text: '<img src="x" onerror="alert(1)">' });

    expect(screen.getByText('<img src="x" onerror="alert(1)">')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
