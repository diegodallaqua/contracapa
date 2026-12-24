/** Look shared by every field in which the reader types or chooses something. */
export const CONTROL_CLASSES =
  'w-full rounded border border-outline bg-surface text-on-surface placeholder:text-on-surface-muted transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none aria-invalid:border-error';

/** Row of options in which only one is active, such as tabs. */
export const SEGMENTS_CLASSES = 'grid gap-1 rounded bg-surface-container p-1';

export const segmentClasses = (isActive: boolean) =>
  `min-h-11 rounded-sm text-label-lg transition-colors ${
    isActive
      ? 'border border-outline-variant bg-surface text-on-surface'
      : 'text-on-surface-muted hover:text-on-surface'
  }`;
