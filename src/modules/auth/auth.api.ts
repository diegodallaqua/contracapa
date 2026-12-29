import { http, setCsrfToken } from '@/shared/api/http-client';

export interface User {
  id: number;
  name: string;
  email: string;
  type: 'admin' | 'reader' | 'demo';
  createdAt: string;
}

export interface Credentials {
  email: string;
  password: string;
}

interface Session {
  user: User | null;
  csrfToken: string | null;
}

interface OpenSession extends Session {
  user: User;
}

/** The session lives in a cookie that scripts cannot read; only the CSRF token is kept here. */
async function openSession<Result extends Session>(
  request: Promise<Result>,
): Promise<Result['user']> {
  const { user, csrfToken } = await request;
  setCsrfToken(csrfToken);
  return user;
}

export const getCurrentUser = (signal: AbortSignal) =>
  openSession(http.get<Session>('/auth/session', { signal }));

export const register = (account: Credentials & { name: string }) =>
  openSession(http.post<OpenSession>('/auth/register', account));

export const login = (credentials: Credentials) =>
  openSession(http.post<OpenSession>('/auth/login', credentials));

export const startDemo = () => openSession(http.post<OpenSession>('/auth/demo'));

export async function logout(): Promise<void> {
  await http.post<void>('/auth/logout');
  setCsrfToken(null);
}
