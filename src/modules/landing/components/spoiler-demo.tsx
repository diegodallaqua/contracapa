import { useId, useState, type CSSProperties } from 'react';
import { BookCover } from '@/modules/books/components/book-cover';
import { LockedCard } from '@/modules/comments/components/locked-card';
import { pluralize, toPercent } from '@/shared/lib/format';
import { coverOf } from '../wall-covers';
import { Scene } from './scene';

const NUMBER_OF_PAGES = 256;

/** Written for this page. None of them tells anything about the story. */
const COMMENTS = [
  {
    page: 13,
    author: 'Helena',
    text: 'Primeira página e já quero ler em voz alta para alguém.',
  },
  {
    page: 71,
    author: 'Rafael',
    text: 'Os capítulos são tão curtos que prometi ler só mais um. Foram sete.',
  },
  {
    page: 148,
    author: 'Beatriz',
    text: 'Copiei uma frase no caderno. Quando vi, tinha copiado a página inteira.',
  },
  {
    page: 256,
    author: 'Lucas',
    text: 'Fechei o livro e fiquei um tempo em silêncio. Quem terminou quer conversar?',
  },
];

/** How far a page is into the book, from 0 to 1. */
const progressOf = (page: number) => (page - 1) / (NUMBER_OF_PAGES - 1);

/**
 * Lets the visitor go through a book and see the discussion open. On phones, the bookmark stays
 * under the header, so that the comments can be seen while it moves.
 */
export function SpoilerDemo() {
  const id = useId();
  const [currentPage, setCurrentPage] = useState(96);
  const readCount = COMMENTS.filter(({ page }) => page <= currentPage).length;

  return (
    <Scene className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:content-center lg:gap-x-20 lg:gap-y-8">
      <div className="flex flex-col gap-4 lg:self-end">
        <h2 className="piece font-display text-display-lg text-balance lg:text-display-xl">
          A conversa se abre conforme você lê
        </h2>
        <p className="piece max-w-prose text-body-lg text-pretty text-on-surface-muted [--order:1]">
          Imagine que este é o livro que você está lendo. Arraste o marcador, como quem avança na
          leitura, e veja os comentários aparecerem.
        </p>
      </div>

      <div className="z-10 -mx-5 bg-background px-5 py-3 md:-mx-6 md:px-6 lg:z-auto lg:m-0 lg:self-start lg:bg-transparent lg:p-0 tall:max-lg:sticky tall:max-lg:top-15">
        <div className="piece rounded-md border border-outline-variant bg-surface p-4 [--order:2] md:p-6">
          <div className="mb-4 flex gap-4 lg:mb-6">
            <BookCover coverUrl={coverOf('dom-casmurro')} className="h-17 w-12 lg:h-28 lg:w-20" />
            <div>
              <p className="font-display text-headline-md">Dom Casmurro</p>
              <p className="text-body-md text-on-surface-muted">Machado de Assis</p>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={id} className="text-label-lg">
              Página atual
            </label>
            <span className="font-mono text-mono-sm tabular-nums">
              {`Pág. ${currentPage} de ${NUMBER_OF_PAGES} · ${toPercent(progressOf(currentPage))}%`}
            </span>
          </div>
          <div className="relative flex items-center">
            <div className="absolute inset-x-0 h-2 overflow-hidden rounded-full bg-outline-variant">
              <div
                style={{ width: `${progressOf(currentPage) * 100}%` }}
                className="h-full bg-accent"
              />
            </div>
            <input
              id={id}
              type="range"
              min={1}
              max={NUMBER_OF_PAGES}
              value={currentPage}
              onChange={(event) => setCurrentPage(Number(event.target.value))}
              className="relative bookmark-slider w-full"
            />
          </div>
          <p role="status" className="text-label-md text-on-surface-muted tabular-nums">
            {pluralize(readCount, 'liberado', 'liberados')} ·{' '}
            {pluralize(COMMENTS.length - readCount, 'bloqueado', 'bloqueados')}
          </p>
        </div>
      </div>

      <ul
        aria-label="Comentários de exemplo"
        className="flex flex-col gap-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
      >
        {COMMENTS.map(({ page, author, text }, index) => (
          <li
            key={page}
            style={{ '--order': index + 1 } as CSSProperties}
            className="piece grid min-h-28"
          >
            {page <= currentPage ? (
              <article className="flex flex-col justify-center gap-1 rounded-md border border-outline-variant bg-surface p-6 transition duration-220 starting:opacity-0">
                <header className="flex items-baseline gap-2">
                  <h3 className="font-display text-title-md">{author}</h3>
                  <span className="font-mono text-mono-sm text-primary tabular-nums">
                    Pág. {page}
                  </span>
                </header>
                <p className="text-body-md text-pretty">{text}</p>
              </article>
            ) : (
              <LockedCard />
            )}
          </li>
        ))}
      </ul>
    </Scene>
  );
}
