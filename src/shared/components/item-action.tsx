import { Icon, type IconName } from './icon';

interface ItemActionProps {
  icon: IconName;
  label: string;
  /** Completes the label for those who cannot see which item the button belongs to. */
  target: string;
  variant?: 'neutral' | 'danger';
  onClick: () => void;
}

/** Discreet button for an action on one item of a list. */
export function ItemAction({ icon, label, target, variant = 'neutral', onClick }: ItemActionProps) {
  return (
    <button
      type="button"
      aria-label={`${label} ${target}`}
      onClick={onClick}
      className={`touch-target inline-flex min-h-9 items-center gap-1 rounded px-2 text-label-sm text-on-surface-muted transition-colors ${
        variant === 'danger' ? 'hover:text-error' : 'hover:text-primary'
      }`}
    >
      <Icon name={icon} className="size-4.5" />
      {label}
    </button>
  );
}
