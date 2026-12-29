import { PasswordField, TextField } from '@/shared/components/fields';
import { Form, FormErrorMessage, SubmitButton } from '@/shared/components/form';
import { useAuth } from '../auth-context';
import { login, register } from '../auth.api';
import { loginSchema, registerSchema } from '../auth.schemas';

export type AuthMode = 'signup' | 'login';

export function AuthForm({ mode }: { mode: AuthMode }) {
  const { signIn } = useAuth();
  const isSignup = mode === 'signup';

  const fields = (
    <>
      {isSignup && (
        <TextField label="Nome" name="name" autoComplete="name" placeholder="Ex.: Clara Mendes" />
      )}
      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="clara@exemplo.com.br"
      />
      <PasswordField
        label="Senha"
        name="password"
        autoComplete={isSignup ? 'new-password' : 'current-password'}
        placeholder={isSignup ? 'Mínimo de 8 caracteres' : undefined}
      />
      <FormErrorMessage />
      <SubmitButton size="extraLarge" className="mt-1 w-full">
        {isSignup ? 'Criar conta e abrir estante' : 'Entrar na estante'}
      </SubmitButton>
    </>
  );

  // React sees the same form in both cases, so what was typed survives the change of tab.
  return isSignup ? (
    <Form schema={registerSchema} onSubmit={async (values) => signIn(await register(values))}>
      {fields}
    </Form>
  ) : (
    <Form schema={loginSchema} onSubmit={async (values) => signIn(await login(values))}>
      {fields}
    </Form>
  );
}
