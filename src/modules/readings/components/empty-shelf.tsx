import { Link } from 'react-router';
import { ButtonLink } from '@/shared/components/button';
import { Icon } from '@/shared/components/icon';

/** A board with room for the first book. On phones, what to do about it comes under the wood. */
export function EmptyShelf() {
  return (
    <section className="grid md:grid-cols-[auto_1fr]">
      {/* The button already says where it leads, so only the mouse and the finger find the outline. */}
      <Link
        to="/adicionar-livro"
        viewTransition
        aria-hidden="true"
        tabIndex={-1}
        className="flex aspect-2/3 w-40 items-center justify-center justify-self-center rounded-t-sm border border-b-0 border-dashed border-outline text-primary transition-colors hover:bg-primary-container md:ml-6 md:w-45"
      >
        <Icon name="add" className="size-8" />
      </Link>
      <div className="-mx-5 wood md:col-span-2 md:row-start-2 md:mx-0" />
      <div className="mt-6 flex flex-col items-center gap-4 text-center md:mt-0 md:ml-10 md:items-start md:self-center md:text-left">
        <h2 className="font-display text-headline-lg text-balance">Sua estante ainda está vazia</h2>
        <p className="max-w-prose text-body-lg text-pretty text-on-surface-muted">
          Adicione o livro que você está lendo agora para registrar sua página atual e acompanhar os
          comentários do clube sem spoilers.
        </p>
        <ButtonLink to="/adicionar-livro" viewTransition icon="add" size="extraLarge">
          Escolher meu primeiro livro
        </ButtonLink>
      </div>
    </section>
  );
}
