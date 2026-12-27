import { useState } from 'react';
import { LockedCard } from '@/modules/comments/components/locked-card';
import { Bookmark } from '@/shared/components/bookmark';
import { Brand } from '@/shared/components/brand';
import { Icon } from '@/shared/components/icon';
import { Page } from '@/shared/components/page';
import { ThemeToggle } from '@/shared/components/theme-toggle';
import { useIsDesktop } from '@/shared/hooks/use-media-query';
import { useAuth } from './auth-context';
import { AuthForm, type AuthMode } from './components/auth-form';
import { AuthTabs } from './components/auth-tabs';
import { DemoButton } from './components/demo-button';

export function AuthPage() {
  const isDesktop = useIsDesktop();
  const { endReason } = useAuth();
  const [mode, setMode] = useState<AuthMode>(endReason === 'expired' ? 'login' : 'signup');

  return (
    <div className="flex min-h-dvh flex-col justify-between p-5 md:p-8">
      <header className="mx-auto flex w-full max-w-md items-center justify-end lg:max-w-5xl lg:justify-between">
        {isDesktop && (
          <div className="flex items-center gap-2">
            <Brand />
          </div>
        )}
        <ThemeToggle />
      </header>

      <Page
        title="Entrar ou criar conta"
        className="mx-auto my-6 max-w-md lg:my-8 lg:grid lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-8"
      >
        {isDesktop && <ClubPresentation />}

        <article className="relative overflow-hidden rounded-lg border border-outline-variant bg-surface p-6 md:p-8 lg:ml-auto lg:w-full lg:max-w-md">
          <Bookmark className="flex h-8 w-6 items-end justify-center pb-1 after:size-2 after:rounded-full after:bg-surface after:opacity-80" />
          {isDesktop ? <CardHeading /> : <BrandHeading />}

          {endReason === 'expired' && (
            <p role="alert" className="mb-6 rounded bg-primary-container p-4 text-label-md">
              Sua sessão expirou. Entre de novo para continuar de onde parou.
            </p>
          )}

          <AuthTabs mode={mode} onChange={setMode}>
            <AuthForm mode={mode} />
          </AuthTabs>

          <div className="mt-6 border-t border-outline-variant pt-4 text-center">
            <DemoButton />
          </div>
        </article>
      </Page>

      <footer className="mx-auto w-full max-w-md text-center text-label-sm text-on-surface-muted lg:max-w-5xl">
        Leituras em domínio público · Sem algoritmo, sem spoilers
      </footer>
    </div>
  );
}

function BrandHeading() {
  return (
    <div className="mb-6 flex flex-col gap-1 pr-8">
      <div className="flex items-center gap-2">
        <Icon name="auto_stories" className="size-6.5 text-primary" />
        <h1 className="font-display text-headline-lg md:text-display-lg">Contracapa</h1>
      </div>
      <p className="text-body-md text-pretty text-on-surface-muted">
        Clube do livro à prova de spoiler. Leia no seu ritmo e comente até a página em que você
        está.
      </p>
    </div>
  );
}

function CardHeading() {
  return (
    <div className="mb-6 pr-8">
      <h2 className="font-display text-headline-lg">Acesse sua estante</h2>
      <p className="text-body-md text-on-surface-muted">
        Entre na sua conta ou crie um cadastro gratuito.
      </p>
    </div>
  );
}

function ClubPresentation() {
  return (
    <section className="flex flex-col gap-6 pr-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-display-lg text-balance">
          Converse sobre o livro sem medo da próxima página.
        </h1>
        <p className="max-w-prose text-body-lg text-pretty text-on-surface-muted">
          No Contracapa, você informa a página em que está lendo e só vê comentários feitos até esse
          ponto. O restante fica guardado até você chegar lá.
        </p>
      </div>
      <div className="max-w-md">
        <LockedCard>Comentários futuros permanecem ocultos, sem autor nem prévia.</LockedCard>
      </div>
    </section>
  );
}
