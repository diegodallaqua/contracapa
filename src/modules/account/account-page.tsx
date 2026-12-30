import { useState } from 'react';
import { useAuth, useCurrentUser } from '@/modules/auth/auth-context';
import { Button } from '@/shared/components/button';
import { ConfirmDialog } from '@/shared/components/modal';
import { Page, PageHeading } from '@/shared/components/page';
import { formatDate } from '@/shared/lib/format';
import { deleteAccount } from './account.api';

export function AccountPage() {
  const { signOut } = useAuth();
  const { name, email, createdAt } = useCurrentUser();
  const [isDeleting, setIsDeleting] = useState(false);

  const details = [
    { label: 'Nome', value: name },
    { label: 'E-mail', value: email },
    { label: 'No clube desde', value: formatDate(createdAt) },
  ];

  return (
    <Page
      title="Minha conta"
      className="mx-auto flex max-w-3xl flex-1 flex-col gap-6 px-5 py-6 md:px-6 md:py-8"
    >
      <PageHeading
        title="Minha conta"
        description="Estes são os únicos dados pessoais que guardamos."
      />

      <dl className="divide-y divide-outline-variant rounded-lg border border-outline-variant bg-surface px-6">
        {details.map(({ label, value }) => (
          <div key={label} className="py-4">
            <dt className="text-label-md text-on-surface-muted">{label}</dt>
            <dd className="text-body-lg wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-lg border border-outline-variant bg-surface p-6">
        <h2 className="mb-1 font-display text-headline-md">Excluir minha conta</h2>
        <p className="mb-4 text-body-md text-pretty text-on-surface-muted">
          Apaga seu cadastro, sua estante, seus comentários e suas denúncias.
        </p>
        <Button variant="outlinedDanger" onClick={() => setIsDeleting(true)}>
          Excluir conta
        </Button>
      </section>

      {isDeleting && (
        <ConfirmDialog
          title="Excluir sua conta?"
          description="Seu cadastro, sua estante, seus comentários e suas denúncias serão apagados agora. Não é possível desfazer."
          confirmLabel="Excluir minha conta"
          onConfirm={async () => {
            await deleteAccount();
            signOut();
          }}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </Page>
  );
}
