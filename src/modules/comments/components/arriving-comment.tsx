import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useIsOnScreen } from '@/shared/hooks/use-is-on-screen';

interface ArrivingCommentProps {
  /** Place among the comments that have just been unlocked, for the ones that open their lock. */
  unlockedOrder?: number;
  children: ReactNode;
}

/** The way a comment arrives does not change afterwards, when the reader unlocks other ones. */
export function ArrivingComment({ unlockedOrder, children }: ArrivingCommentProps) {
  const [order] = useState(unlockedOrder);

  return order === undefined ? children : <OpeningCard order={order}>{children}</OpeningCard>;
}

/** The locked card that was in the place of the comment opens as soon as it can be seen. */
function OpeningCard({ order, children }: { order: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const isOnScreen = useIsOnScreen(ref);
  const style = { '--order': order, '--play': isOnScreen ? 'running' : 'paused' } as CSSProperties;

  return (
    <div ref={ref} style={style} className="relative motion-safe:unlocked">
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex opening-card items-center gap-4 rounded-md border border-dashed border-outline bg-surface-container p-6 motion-reduce:hidden"
      >
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-surface">
          <OpeningLock />
        </div>
        <p className="text-label-lg">Comentário liberado</p>
      </div>
    </div>
  );
}

/** The same drawing of the icon, in two parts, so that the shackle can move. */
function OpeningLock() {
  return (
    <svg
      viewBox="0 -960 960 960"
      fill="currentColor"
      className="size-5.5 overflow-visible text-accent"
    >
      <path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h480q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm240-200q33 0 56.5-23.5T560-360q0-33-23.5-56.5T480-440q-33 0-56.5 23.5T400-360q0 33 23.5 56.5T480-280Z" />
      <path
        d="M280-640v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h-80v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80h-80Z"
        className="opening-shackle"
      />
    </svg>
  );
}
