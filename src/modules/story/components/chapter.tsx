import type { CSSProperties, ReactNode } from 'react';
import { Bookmark } from '@/shared/components/bookmark';

interface ChapterProps {
  number: number;
  numberOfChapters: number;
  title: string;
  picture: ReactNode;
  /** The text. */
  children: ReactNode;
}

/**
 * When the book shows two pages, the picture is on the back of the leaf before and the text, on the
 * front of the next one. Otherwise they share the same page.
 */
export function Chapter({ number, numberOfChapters, title, picture, children }: ChapterProps) {
  return (
    <article
      style={{ '--index': number } as CSSProperties}
      className="rounded-r-md p-[7%] pb-11 paper not-book:relative not-book:grid not-book:w-full not-book:max-w-4xl not-book:gap-6 not-book:border not-book:border-outline-variant md:not-book:grid-cols-2 md:not-book:items-center md:not-book:gap-12 single:recto single:inset-0 single:flex single:flex-col single:gap-6 spread:contents"
    >
      <div className="flex min-h-0 flex-1 items-center justify-center spread:verso spread:top-0 spread:right-1/2 spread:bottom-[calc((var(--index)-var(--turns))*1px)] spread:left-[calc((var(--index)-var(--turns))*1.5px)] spread:rounded-l-sm spread:p-[3.5%] spread:paper">
        {picture}
      </div>
      <div className="@container flex flex-col spread:recto spread:top-0 spread:right-[calc(var(--index)*-1.5px)] spread:bottom-[calc(var(--index)*-1px)] spread:left-1/2 spread:justify-center spread:rounded-r-sm spread:p-[4.2%] spread:paper">
        <Bookmark className="h-[min(16cqw,5rem)] w-[min(6.4cqw,2rem)] ribbon" />
        <h2 className="mb-3 font-display story-title font-bold tracking-tight text-balance md:mb-6">
          {title}
        </h2>
        <p className="max-w-prose font-display story-text text-pretty">{children}</p>
        <p className="absolute right-6 bottom-4 font-mono text-mono-sm text-on-surface-muted tabular-nums spread:right-[4.2%] spread:bottom-6">
          pág. {number} de {numberOfChapters}
        </p>
      </div>
    </article>
  );
}
