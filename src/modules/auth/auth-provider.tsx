import { useEffect, useState, type ReactNode } from 'react';
import { setSessionExpiredHandler } from '@/shared/api/http-client';
import { useResource } from '@/shared/hooks/use-resource';
import { AuthContext, type Auth } from './auth-context';
import { getCurrentUser } from './auth.api';
import { rememberSession } from './session-hint';

/** Finds out who is signed in. Only the screens that depend on the answer wait for it. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, error, reload, setData: setUser } = useResource('session', getCurrentUser);
  const [endReason, setEndReason] = useState<Auth['endReason']>(null);

  function endSession(reason: Auth['endReason']) {
    setUser(null);
    setEndReason(reason);
  }

  useEffect(() => setSessionExpiredHandler(() => endSession('expired')));

  useEffect(() => {
    if (user !== undefined) rememberSession(user !== null);
  }, [user]);

  const auth: Auth = {
    user,
    error,
    retry: reload,
    endReason,
    signIn: (nextUser) => {
      setUser(nextUser);
      setEndReason(null);
    },
    signOut: () => endSession('signedOut'),
  };

  return <AuthContext value={auth}>{children}</AuthContext>;
}
