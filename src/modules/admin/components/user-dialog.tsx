import type { User } from '@/modules/auth/auth.api';
import { PasswordField, SelectField, TextField } from '@/shared/components/fields';
import { Form, FormActions } from '@/shared/components/form';
import { Modal } from '@/shared/components/modal';
import { createUser, updateUser } from '../admin.api';
import { newUserSchema, userChangesSchema } from '../admin.schemas';

interface UserDialogProps {
  /** User being edited. Without it, the window creates a new one. */
  user?: User;
  onSaved: (user: User, message: string) => void;
  onClose: () => void;
}

export function UserDialog({ user, onSaved, onClose }: UserDialogProps) {
  const fields = (
    <>
      <TextField label="Nome" name="name" maxLength={100} defaultValue={user?.name} />
      <TextField label="E-mail" name="email" type="email" defaultValue={user?.email} />
      <PasswordField
        label={user ? 'Nova senha (opcional)' : 'Senha'}
        name="password"
        autoComplete="new-password"
        hint={user ? 'Deixe em branco para manter a senha atual.' : 'Mínimo de 8 caracteres.'}
        required={!user}
      />
      {user?.type !== 'demo' && (
        <SelectField label="Tipo de usuário" name="type" defaultValue={user?.type ?? 'reader'}>
          <option value="reader">Leitor</option>
          <option value="admin">Administrador</option>
        </SelectField>
      )}
    </>
  );

  return (
    <Modal title={user ? 'Editar usuário' : 'Novo usuário'} onClose={onClose}>
      {(close) =>
        user ? (
          <Form
            schema={userChangesSchema}
            onSubmit={async (values) => {
              onSaved(await updateUser(user.id, values), 'Usuário atualizado.');
              close();
            }}
          >
            {fields}
            <FormActions submitLabel="Salvar usuário" onCancel={close} />
          </Form>
        ) : (
          <Form
            schema={newUserSchema}
            onSubmit={async (values) => {
              onSaved(await createUser(values), 'Usuário criado.');
              close();
            }}
          >
            {fields}
            <FormActions submitLabel="Criar usuário" onCancel={close} />
          </Form>
        )
      }
    </Modal>
  );
}
