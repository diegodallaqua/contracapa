import { Button } from '@/shared/components/button';
import armchairs from '@/shared/images/armchairs.webp';

/** Two armchairs waiting for somebody to start the conversation. */
export function EmptyDiscussion({ onComment }: { onComment: () => void }) {
  return (
    <section className="flex flex-col items-center gap-6 rounded-lg border border-outline-variant bg-surface p-6 text-center sm:flex-row sm:gap-8 sm:text-left">
      <img src={armchairs} alt="" width={720} height={900} className="w-44 shrink-0 sm:w-52" />
      <div>
        <h3 className="mb-1 font-display text-headline-md text-balance">
          Ninguém comentou este livro ainda
        </h3>
        <p className="mb-6 text-body-md text-pretty text-on-surface-muted">
          Que tal registrar a primeira impressão? Seu comentário só aparece para quem já chegou à
          página que você indicar.
        </p>
        <Button variant="secondary" icon="edit_note" onClick={onComment}>
          Escrever o primeiro comentário
        </Button>
      </div>
    </section>
  );
}
