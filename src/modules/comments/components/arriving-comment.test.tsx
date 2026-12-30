import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { scrollPast } from '../../../../tests/support/scroll';
import { ArrivingComment } from './arriving-comment';

const arriving = (unlockedOrder?: number) => (
  <ArrivingComment unlockedOrder={unlockedOrder}>
    <article>Um comentário.</article>
  </ArrivingComment>
);

const locks = () => screen.queryAllByText('Comentário liberado');
const comment = () => screen.getByRole('article');

describe('ArrivingComment', () => {
  it('opens a lock only over what has just been unlocked', () => {
    const { rerender } = render(arriving());
    expect(locks()).toHaveLength(0);

    rerender(<div key="unlocked">{arriving(0)}</div>);
    expect(locks()).toHaveLength(1);
  });

  it('arrives only once, whatever is unlocked afterwards', () => {
    const { rerender } = render(arriving(0));
    const [lock] = locks();

    rerender(arriving());
    expect(locks()).toEqual([lock]);

    rerender(<div key="already there">{arriving()}</div>);
    rerender(<div key="already there">{arriving(2)}</div>);
    expect(locks()).toHaveLength(0);
  });

  it('waits to be on the screen', () => {
    render(arriving(0));
    expect(comment().parentElement).toHaveStyle({ '--play': 'running' });

    scrollPast(comment());

    expect(comment().parentElement).toHaveStyle({ '--play': 'paused' });
  });

  it('never hides the comment from who listens to the page', () => {
    render(arriving(0));

    expect(comment()).toBeVisible();
    expect(locks()[0]?.closest('[aria-hidden]')).toBeInTheDocument();
  });
});
