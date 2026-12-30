import { toPercent } from '@/shared/lib/format';

interface ProgressBarProps {
  label: string;
  pageLabel: string;
  currentPage: number;
  numberOfPages: number;
  className?: string;
  trackClassName?: string;
}

export function ProgressBar({
  label,
  pageLabel,
  currentPage,
  numberOfPages,
  className = '',
  trackClassName = 'h-2',
}: ProgressBarProps) {
  const percent = toPercent(currentPage / numberOfPages);

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-2 font-mono text-mono-sm tabular-nums">
        <span>{`${pageLabel} ${currentPage} de ${numberOfPages}`}</span>
        <span className="text-on-surface-muted">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full overflow-hidden rounded-full bg-surface-container ${trackClassName}`}
      >
        <div
          style={{ transform: `translateX(${percent - 100}%)` }}
          className="h-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)]"
        />
      </div>
    </div>
  );
}
