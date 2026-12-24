import { z } from 'zod';

export const accountEmail = z.string().trim().pipe(z.email('Informe um e-mail válido.'));

export const newPassword = z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.');

export const accountName = z
  .string()
  .trim()
  .min(1, 'Informe seu nome para aparecer nos comentários.')
  .max(100, 'Use no máximo 100 caracteres no nome.');

export const loginSchema = z.object({
  email: accountEmail,
  password: z.string().min(1, 'Informe sua senha.'),
});

export const registerSchema = z.object({
  name: accountName,
  email: accountEmail,
  password: newPassword,
});
