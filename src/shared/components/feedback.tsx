import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from './button';
import { Icon, type IconName } from './icon';

interface StatusMessageProps {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

/**
 * Confirmation of something that has just worked. The region stays on the page while it is empty,
 * because screen readers only announce changes in regions they already know.
 */
export function StatusMessage({ children, action, className = '' }: StatusMessageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (children) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [children]);

  return (
    <div role="status" ref={ref} className="scroll-mt-28">
      {children && (
        <div
          className={`flex items-center justify-between gap-4 rounded-md bg-primary-container p-4 text-on-primary-container ${className}`}
        >
          <div className="flex items-center gap-2">
            <Icon name="check_circle" />
            <span className="text-label-md">{children}</span>
          </div>
          {action}
        </div>
      )}
    </div>
  );
}

interface EmptyStateProps {
  icon: IconName;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ icon, title, children, action }: EmptyStateProps) {
  return (
    <section className="mx-auto my-8 max-w-lg rounded-lg border border-outline-variant bg-surface p-8 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary-container">
        <Icon name={icon} className="size-7 text-primary" />
      </div>
      <h2 className="mb-1 font-display text-headline-md">{title}</h2>
      <div className="text-body-md text-pretty text-on-surface-muted">{children}</div>
      {action && <div className="mt-6">{action}</div>}
    </section>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert">
      <EmptyState
        icon="error"
        title="Não foi possível carregar"
        action={<Button onClick={onRetry}>Tentar novamente</Button>}
      >
        {message}
      </EmptyState>
    </div>
  );
}

interface LoadingProps {
  label: string;
  /** Outline of what is coming, so that the page does not jump when it arrives. */
  children?: ReactNode;
}

/** Part of that outline, in the place of a text, of an image or of a button. */
export function Placeholder({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-sm bg-outline-variant ${className}`} />;
}

export function Loading({ label, children }: LoadingProps) {
  return (
    <div role="status">
      <span className={children ? 'sr-only' : 'flex items-center justify-center gap-2 py-8'}>
        {!children && (
          <Icon name="progress_activity" className="size-6 animate-spin text-primary" />
        )}
        {label}
      </span>
      {children && <div aria-hidden="true">{children}</div>}
    </div>
  );
}
