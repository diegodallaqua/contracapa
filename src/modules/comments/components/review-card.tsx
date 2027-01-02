import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from '@/shared/components/icon';

/**
 * What an LLM wrote about the book. Nothing in it is ahead of the reader, so there is no lock. Only
 * the beginning shows at first, because the comments are what brings the reader back. The API does
 * not accept a review so short that it would fit in these lines.
 */
export function ReviewCard({ text }: { text: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  function toggle() {
    flushSync(() => setIsOpen(!isOpen));
    // The text closes from its end, and not every browser keeps the reader near what is left of it.
    if (isOpen) ref.current?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <article
      ref={ref}
      className="flex animate-enter scroll-mt-20 flex-col gap-2 rounded-md border border-outline-variant bg-surface-container p-6"
    >
      <header className="flex items-start gap-2">
        <Icon name="auto_stories" className="size-6 text-primary" />
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h3 className="font-display text-title-md">Resenha escrita por IA</h3>
          <p className="text-label-sm text-on-surface-muted">
            Sem spoilers, mas pode conter imprecisões
          </p>
        </div>
      </header>
      <p
        className={`max-w-prose text-body-md text-pretty wrap-anywhere whitespace-pre-line ${isOpen ? '' : 'line-clamp-5'}`}
      >
        {text}
      </p>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={toggle}
        className="touch-target self-start text-label-md text-primary hover:underline"
      >
        {isOpen ? 'Mostrar menos' : 'Ler resenha completa'}
      </button>
    </article>
  );
}
