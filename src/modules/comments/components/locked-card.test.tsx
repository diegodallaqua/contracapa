import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LockedCard } from './locked-card';

describe('LockedCard', () => {
  it('asks the reader to go on without telling anything about the comment', () => {
    render(<LockedCard />);

    expect(screen.getByRole('article')).toHaveTextContent(
      /^Continue lendo para liberarComentário protegido contra spoilers\.$/,
    );
  });

  it('offers no action', () => {
    render(<LockedCard />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
