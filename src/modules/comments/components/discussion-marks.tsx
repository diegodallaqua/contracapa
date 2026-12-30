import { useEffect, useRef } from 'react';
import { Icon } from '@/shared/components/icon';
import { pluralize } from '@/shared/lib/format';

/** How long the progress bar takes to reach the new page. */
const BAR_MOVEMENT_IN_MS = 500;

const MARK =
  'flex items-center gap-2 text-label-md after:h-px after:flex-1 after:bg-outline-variant';

/** Where the reader is. What comes after it is still ahead. */
export function ReaderMark({ page }: { page: number }) {
  return (
    <p className={MARK}>
      <span aria-hidden="true" className="h-6 w-3.5 bg-accent ribbon" />
      Você está na pág. {page}
    </p>
  );
}

/** Where the comments that have just been unlocked begin. The page goes there after the bar moves. */
export function UnlockedMark({ count }: { count: number }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ref.current?.scrollIntoView({ block: 'nearest', behavior: isStill ? 'auto' : 'smooth' });
    }, BAR_MOVEMENT_IN_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <p ref={ref} className={`scroll-mt-28 scroll-mb-[60vh] lg:scroll-mb-64 ${MARK}`}>
      <Icon name="lock_open" className="size-5 text-accent" />
      {pluralize(count, 'comentário liberado', 'comentários liberados')}
    </p>
  );
}
