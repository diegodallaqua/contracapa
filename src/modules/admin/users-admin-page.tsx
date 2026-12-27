import { useState } from 'react';
import type { User } from '@/modules/auth/auth.api';
import { useAuth, useCurrentUser } from '@/modules/auth/auth-context';
import { ConfirmDialog } from '@/shared/components/modal';
import { formatDate } from '@/shared/lib/format';
import { deleteUser, listUsers } from './admin.api';
import { AdminItem, AdminList } from './components/admin-list';
import { AdminPage } from './components/admin-page';
import { UserDialog } from './components/user-dialog';
import { useAdminList } from './use-admin-list';

const TYPE_LABELS: Record<User['type'], string> = {
  admin: 'Administrador',
  reader: 'Leitor',
  demo: 'Demonstração',
};

type OpenDialog = { type: 'form'; user?: User } | { type: 'delete'; user: User };

export function UsersAdminPage() {
  const { signIn, signOut } = useAuth();
  const currentUser = useCurrentUser();
  const list = useAdminList('admin-users', listUsers);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setDialog(null);

  function handleSaved(user: User, message: string) {
    // Administrators can also change their own name and type, which the whole site uses.
    if (user.id === currentUser.id) signIn(user);
    list.refresh(message);
  }

  async function handleDelete(user: User) {
    await deleteUser(user.id);
    if (user.id === currentUser.id) signOut();
    else list.refresh(`A conta de ${user.name} foi excluída.`);
  }

  return (
    <AdminPage title="Usuários">
      <AdminList
        list={list}
        searchLabel="Buscar por nome ou e-mail"
        createLabel="Novo usuário"
        emptyMessage="Nenhum usuário encontrado."
        onCreate={() => setDialog({ type: 'form' })}
      >
        {(user) => (
          <AdminItem
            key={user.id}
            name={user.name}
            onEdit={() => setDialog({ type: 'form', user })}
            onDelete={() => setDialog({ type: 'delete', user })}
          >
            <h2 className="font-display text-title-md wrap-anywhere">{user.name}</h2>
            <p className="text-body-md wrap-anywhere text-on-surface-muted">{user.email}</p>
            <p className="text-label-sm text-on-surface-muted">
              {TYPE_LABELS[user.type]} · desde {formatDate(user.createdAt)}
            </p>
          </AdminItem>
        )}
      </AdminList>

      {dialog?.type === 'form' && (
        <UserDialog user={dialog.user} onSaved={handleSaved} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title={dialog.user.id === currentUser.id ? 'Excluir sua conta?' : 'Excluir usuário?'}
          description={`A conta de ${dialog.user.name} será apagada, com a estante, os comentários e as denúncias. Não é possível desfazer.`}
          confirmLabel="Excluir usuário"
          onConfirm={() => handleDelete(dialog.user)}
          onClose={closeDialog}
        />
      )}
    </AdminPage>
  );
}
