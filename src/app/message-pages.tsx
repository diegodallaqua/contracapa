import { ButtonLink, Button } from '@/shared/components/button';
import { EmptyState } from '@/shared/components/feedback';
import { Page } from '@/shared/components/page';

export function NotFoundPage() {
  return (
    <Page title="Página não encontrada" className="p-5">
      <EmptyState
        icon="search_off"
        title="Esta página não existe"
        action={<ButtonLink to="/estante">Ir para minha estante</ButtonLink>}
      >
        O endereço pode estar incompleto ou ter mudado.
      </EmptyState>
    </Page>
  );
}

/** Last resort for unexpected failures. */
export function CrashPage() {
  return (
    <Page title="Algo deu errado" className="p-5">
      <EmptyState
        icon="error"
        title="Algo deu errado"
        action={<Button onClick={() => window.location.reload()}>Recarregar a página</Button>}
      >
        Não conseguimos mostrar esta página. Seu progresso e seus comentários continuam salvos.
      </EmptyState>
    </Page>
  );
}
