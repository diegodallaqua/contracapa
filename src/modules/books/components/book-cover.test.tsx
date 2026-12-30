import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BookCover } from './book-cover';

describe('BookCover', () => {
  it('shows the drawing of a book in place of an image that cannot be opened', () => {
    const { container, rerender } = render(<BookCover coverUrl="/covers/a.webp" className="" />);
    const image = () => container.querySelector('img');
    expect(image()).toHaveAttribute('src', '/covers/a.webp');

    fireEvent.error(image()!);
    expect(image()).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();

    rerender(<BookCover coverUrl="/covers/b.webp" className="" />);
    expect(image()).toHaveAttribute('src', '/covers/b.webp');
  });

  it('prints the title of a book without a cover, which nobody hears twice', () => {
    const { container, rerender } = render(
      <BookCover coverUrl={null} title="Úrsula" className="" />,
    );
    expect(container).toHaveTextContent('Úrsula');
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');

    rerender(<BookCover coverUrl="/covers/a.webp" title="Úrsula" className="" />);
    expect(container).not.toHaveTextContent('Úrsula');

    fireEvent.error(container.querySelector('img')!);
    expect(container).toHaveTextContent('Úrsula');
  });
});
