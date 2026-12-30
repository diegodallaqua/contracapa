import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useWheelGesture } from '../use-wheel-gesture';

interface StoryBookProps {
  /** How many times the reader turns a leaf, counting the covers. */
  turns: number;
  /** From the front cover, whose `--index` is zero, to the back one. */
  children: ReactNode;
}

/**
 * Book that stays on the screen while the page scrolls. Each step of the scroll turns one leaf, and
 * the browser only stops between them, so that the book always ends up flat.
 */
export function StoryBook({ turns, children }: StoryBookProps) {
  const steps = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);

  // Stops listening before the book leaves the page, because leaving also moves the scroll.
  useLayoutEffect(() => {
    function turnLeaves() {
      const step = steps.current!.firstElementChild!.getBoundingClientRect();
      const page = Math.min(Math.max(window.scrollY / step.height, 0), turns);
      book.current!.style.setProperty('--page', String(page || 0));
    }

    turnLeaves();
    window.addEventListener('scroll', turnLeaves, { passive: true });
    window.addEventListener('resize', turnLeaves);
    return () => {
      window.removeEventListener('scroll', turnLeaves);
      window.removeEventListener('resize', turnLeaves);
    };
  }, [turns]);

  const openAt = (page: number) => steps.current!.children[page]?.scrollIntoView();

  // A finger holds the leaf while it moves, but the notches of a wheel would leave it halfway.
  useWheelGesture(
    () => getComputedStyle(steps.current!).display !== 'none',
    (direction) => {
      const page = Number(book.current!.style.getPropertyValue('--page'));
      openAt(Math.round(page) + direction);
    },
  );

  return (
    <div className="book:grid">
      <div ref={steps} aria-hidden="true" className="not-book:hidden book:[grid-area:1/1]">
        {Array.from({ length: turns }, (_, step) => (
          <div key={step} className="h-[60svh] snap-start snap-always" />
        ))}
        <div className="h-[calc(100lvh-3.75rem)] snap-start snap-always" />
      </div>

      {/* The links are all on the last page, which the Tab key reaches with the book still closed. */}
      <div
        onFocus={() => openAt(turns)}
        className="book:sticky book:top-15 book:grid book:h-[calc(100svh-3.75rem)] book:place-items-center book:overflow-hidden book:[grid-area:1/1] single:pr-1.5"
      >
        <div
          ref={book}
          style={{ '--turns': turns } as CSSProperties}
          className="relative open-book not-book:flex not-book:flex-col not-book:items-center not-book:gap-6 not-book:p-5"
        >
          <Board index={1} className="right-[calc(50%-1px)] -left-4 rounded-l-md spread:verso" />
          <Board index={turns - 1} className="-right-4 left-1/2 rounded-r-md spread:recto" />
          {children}
        </div>
      </div>
    </div>
  );
}

/** Inside of a cover, which appears around the pages. Its shadow falls on the table, under them. */
function Board({ index, className }: { index: number; className: string }) {
  return (
    <div
      aria-hidden="true"
      style={{ '--index': index, zIndex: 0 } as CSSProperties}
      className={`-top-2.5 -bottom-3.5 bg-cover not-spread:hidden after:hidden spread:book-shadow ${className}`}
    />
  );
}
