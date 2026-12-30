import { Icon } from '@/shared/components/icon';

/** Stands for a comment ahead of the reader. Nothing about it is known, not even who wrote it. */
export function LockedCard({
  title = 'Continue lendo para liberar',
  children = 'Comentário protegido contra spoilers.',
}) {
  return (
    <article className="flex items-center gap-4 rounded-md border border-dashed border-outline bg-surface-container p-6">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-surface">
        <Icon name="lock" className="size-5.5 text-accent" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-label-lg">{title}</p>
        <p className="text-body-md text-on-surface-muted">{children}</p>
      </div>
    </article>
  );
}
