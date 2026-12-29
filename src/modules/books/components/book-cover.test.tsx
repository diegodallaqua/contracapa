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
});
