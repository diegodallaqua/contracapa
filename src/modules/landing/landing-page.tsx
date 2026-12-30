import { DemoButton } from '@/modules/auth/components/demo-button';
import { EntryLinks } from '@/modules/auth/components/entry-links';
import { Page } from '@/shared/components/page';
import { PublicLayout } from '@/shared/components/public-layout';
import { ClosingBook } from './components/closing-book';
import { CoverWall } from './components/cover-wall';
import { CommentedPagePreview, SearchPreview, ShelfPreview } from './components/previews';
import { Feature } from './components/scene';
import { SpoilerDemo } from './components/spoiler-demo';

export function LandingPage() {
  return (
    <PublicLayout actions={<EntryLinks />}>
      <Page title="Clube do livro à prova de spoiler">
        <section className="relative isolate overflow-hidden">
          <CoverWall />
          <div className="grid min-h-[min(calc(100svh-3.75rem),58rem)] place-items-center px-5 py-20">
            <div className="clearing flex max-w-xl flex-col items-center gap-6 text-center">
              <h1 className="font-display text-display-lg text-balance lg:text-display-2xl">
                Converse sobre o livro sem medo da próxima página.
              </h1>
              <p className="max-w-lg text-body-lg text-balance text-on-surface-muted">
                No Contracapa, você informa a página em que está lendo e só vê comentários feitos
                até esse ponto. O restante fica guardado até você chegar lá.
              </p>
              <DemoButton />
            </div>
          </div>
        </section>

        <Feature
          title="Encontre o livro que está na sua cabeceira"
          description="Procure pelo título ou pelo autor no catálogo do clube e na Open Library, uma biblioteca aberta na internet. Se o livro não aparecer, cadastre você, com a foto da capa."
        >
          <SearchPreview />
        </Feature>
        <Feature
          isWide
          title="Monte a estante com a edição que você tem"
          description="Informe quantas páginas tem o seu exemplar e em qual você está. O Contracapa compara o ponto da história, não o número da página. Assim, quem lê a edição de bolso conversa com quem lê a de capa dura."
        >
          <ShelfPreview />
        </Feature>
        <Feature
          title="Comente no ponto exato da leitura"
          description="Uma frase mexeu com você? Escreva ali mesmo, com a página ao lado. Quem ainda não chegou fica sabendo que existe um comentário, sem ver o texto nem o nome de quem escreveu."
        >
          <CommentedPagePreview />
        </Feature>
        <SpoilerDemo />
        <ClosingBook />
      </Page>
    </PublicLayout>
  );
}
