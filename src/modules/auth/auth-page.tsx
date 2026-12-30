import { useState } from 'react';
import { useLocation } from 'react-router';
import { Bookmark } from '@/shared/components/bookmark';
import { Page } from '@/shared/components/page';
import { PublicLayout } from '@/shared/components/public-layout';
import { useAuth } from './auth-context';
import { AuthForm } from './components/auth-form';
import { AuthTabs } from './components/auth-tabs';
import { DemoButton } from './components/demo-button';
import type { EntryState } from './route-guards';

export function AuthPage() {
  const { endReason } = useAuth();
  const { mode: initialMode = 'login' } = (useLocation().state ?? {}) as EntryState;
  const [mode, setMode] = useState(initialMode);

  return (
    <PublicLayout>
      <Page title="Entrar ou criar conta" className="m-auto max-w-md px-5 py-8 md:px-0">
        {endReason === 'expired' && (
          <p role="alert" className="mb-4 rounded-md bg-primary-container p-4 text-label-md">
            Sua sessão expirou. Entre de novo para continuar de onde parou.
          </p>
        )}

        <article className="relative overflow-hidden rounded-lg border border-outline-variant bg-surface p-6 md:p-8">
          <Bookmark className="flex h-8 w-6 items-end justify-center pb-1 after:size-2 after:rounded-full after:bg-surface after:opacity-80" />
          <div className="mb-6 pr-8">
            <h1 className="font-display text-headline-lg">Acesse sua estante</h1>
            <p className="text-body-md text-on-surface-muted">
              Entre na sua conta ou crie um cadastro gratuito.
            </p>
          </div>

          <AuthTabs mode={mode} onChange={setMode}>
            <AuthForm mode={mode} />
          </AuthTabs>

          <div className="mt-6 border-t border-outline-variant pt-6">
            <DemoButton />
          </div>
        </article>
      </Page>
    </PublicLayout>
  );
}
