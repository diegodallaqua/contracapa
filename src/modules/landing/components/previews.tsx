import type { CSSProperties, ReactNode } from 'react';
import { BookResultCard } from '@/modules/books/components/book-result-card';
import { ProgressBar } from '@/modules/readings/components/progress-bar';
import { Bookmark } from '@/shared/components/bookmark';
import { SearchField } from '@/shared/components/search-field';
import shelfBoard from '../images/shelf-board.webp';
import { coverOf } from '../wall-covers';

/** Parts of the club that are only here to be seen: nothing in them answers to the visitor. */
function Preview({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" inert className="relative isolate flex flex-col gap-4 select-none">
      {children}
    </div>
  );
}

const ignore = () => undefined;
const orderOf = (order: number) => ({ '--order': order }) as CSSProperties;

const FOUND_BOOKS = [
  { title: 'Dom Casmurro', cover: 'dom-casmurro', pages: 256 },
  {
    title: 'Memórias Póstumas de Brás Cubas',
    cover: 'memorias-postumas-de-bras-cubas',
    pages: 240,
  },
  { title: 'Quincas Borba', cover: 'quincas-borba', pages: 288 },
] as const;

export function SearchPreview() {
  return (
    <Preview>
      <img
        src={coverOf('dom-casmurro')}
        alt=""
        className="piece absolute -top-36 -right-28 -z-10 hidden w-64 rotate-12 rounded-sm staged:block"
      />
      <img
        src={coverOf('quincas-borba')}
        alt=""
        className="piece absolute -bottom-56 left-8 -z-10 hidden w-56 -rotate-10 rounded-sm staged:block"
      />
      <div className="piece [--order:1]">
        <SearchField label="Buscar livro" value="machado de assis" onChange={ignore} />
      </div>
      {FOUND_BOOKS.map(({ title, cover, pages }, index) => (
        <div key={cover} style={orderOf(index + 2)} className="piece">
          <BookResultCard
            book={{
              id: index,
              openLibraryId: null,
              title,
              author: 'Machado de Assis',
              coverUrl: coverOf(cover),
              suggestedNumberOfPages: pages,
            }}
            onAdd={ignore}
          />
        </div>
      ))}
    </Preview>
  );
}

const SHELF = [
  { cover: 'o-cortico', page: 101, pages: 224 },
  { cover: 'frankenstein', page: 178, pages: 240 },
  { cover: 'macunaima', page: 34, pages: 176 },
  { cover: 'alice-no-pais-das-maravilhas', page: 122, pages: 144 },
  { cover: 'jane-eyre', page: 268, pages: 528 },
] as const;

const SHELF_COLUMNS =
  'grid auto-cols-[9.5rem] grid-flow-col gap-x-5 md:auto-cols-fr md:gap-x-10 md:px-6';

/** Books standing on a board, each one with its progress on the edge of the shelf. */
export function ShelfPreview() {
  return (
    <Preview>
      <div>
        <div className={`items-end ${SHELF_COLUMNS}`}>
          {SHELF.map(({ cover }, index) => (
            <img
              key={cover}
              src={coverOf(cover)}
              alt=""
              style={orderOf(2 + index / 2)}
              className="piece w-full rounded-t-sm"
            />
          ))}
        </div>
        <div className="piece [--order:5]">
          <div
            style={{ backgroundImage: `url(${shelfBoard})` }}
            className="-mx-5 h-9 bg-size-[auto_100%] md:mx-0"
          />
          <div className={`mt-4 ${SHELF_COLUMNS}`}>
            {SHELF.map(({ cover, page, pages }) => (
              <ProgressBar
                key={cover}
                label=""
                pageLabel="Pág."
                currentPage={page}
                numberOfPages={pages}
              />
            ))}
          </div>
        </div>
      </div>
    </Preview>
  );
}

/** Beginning of Dom Casmurro, with a comment on the sentence that deserved it. */
export function CommentedPagePreview() {
  return (
    <Preview>
      <div className="relative mb-14 max-w-md self-center">
        <div className="piece relative border border-outline-variant bg-surface px-8 pt-12 pb-20 font-display text-story [--order:2] md:px-12">
          <Bookmark className="h-24 w-8 ribbon" />
          <p className="mb-6 text-center text-headline-md">I · Do título</p>
          <p className="indent-6">
            Uma noite destas, vindo da cidade para o Engenho Novo, encontrei no trem da Central um
            rapaz aqui do bairro, que eu{' '}
            <mark className="bg-accent-surface text-on-surface">conheço de vista e de chapéu</mark>.
            Cumprimentou-me, sentou-se ao pé de mim, falou da lua e dos ministros, e acabou
            recitando-me versos.
          </p>
        </div>
        <div className="piece absolute -right-4 -bottom-14 left-10 rounded-md border border-outline-variant bg-surface p-6 [--order:4] xl:-right-16">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-title-md">Você</span>
            <span className="font-mono text-mono-sm text-primary tabular-nums">Pág. 13</span>
          </p>
          <p className="mt-1 text-body-md">
            “De vista e de chapéu”. Vou passar a semana procurando alguém para descrever assim.
          </p>
        </div>
      </div>
    </Preview>
  );
}
