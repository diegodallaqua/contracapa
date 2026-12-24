import { createContext, use } from 'react';
import type { User } from './auth.api';

export interface Auth {
  user: User | null;
  /** Why there is no user anymore, when there was one. */
  endReason: 'signedOut' | 'expired' | null;
  signIn: (user: User) => void;
  signOut: () => void;
}

export const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
  const auth = use(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>.');
  return auth;
}

/** User of the screens that only open with a session. */
export function useCurrentUser(): User {
  const { user } = useAuth();
  if (!user) throw new Error('This screen must be inside <RequireAuth>.');
  return user;
}
