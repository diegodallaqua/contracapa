import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressBar } from './progress-bar';

const renderBar = (currentPage: number, numberOfPages: number) =>
  render(
    <ProgressBar
      label="Progresso em Iracema"
      pageLabel="Pág."
      currentPage={currentPage}
      numberOfPages={numberOfPages}
    />,
  );

describe('ProgressBar', () => {
  it.each([
    { currentPage: 1, numberOfPages: 256, percent: 0 },
    { currentPage: 142, numberOfPages: 256, percent: 55 },
    { currentPage: 10, numberOfPages: 10, percent: 100 },
  ])('shows page $currentPage of $numberOfPages as $percent%', (props) => {
    renderBar(props.currentPage, props.numberOfPages);

    expect(
      screen.getByText(`Pág. ${props.currentPage} de ${props.numberOfPages}`),
    ).toBeInTheDocument();
    expect(screen.getByText(`${props.percent}%`)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', `${props.percent}`);
  });

  it('has a name for those who cannot see it', () => {
    renderBar(10, 100);

    expect(screen.getByRole('progressbar')).toHaveAccessibleName('Progresso em Iracema');
  });
});
