import type { ComponentProps } from 'react';
import { Button } from '@/shared/components/button';
import { Icon } from '@/shared/components/icon';

interface UpdateProgressButtonProps extends Omit<ComponentProps<typeof Button>, 'children'> {
  /** Whether the reader has just used it to save a page. */
  wasSaved: boolean;
}

/** The confirmation takes its place for a moment, next to the bar that has just moved. */
export function UpdateProgressButton({ wasSaved, ...props }: UpdateProgressButtonProps) {
  return (
    <div className="relative">
      <Button className="w-full" {...props}>
        Atualizar progresso
      </Button>
      {wasSaved && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex animate-notice items-center justify-center gap-1 rounded border border-primary bg-primary-container text-label-md text-on-primary-container"
        >
          <Icon name="check_circle" className="size-4.5" />
          Progresso salvo
        </span>
      )}
    </div>
  );
}
