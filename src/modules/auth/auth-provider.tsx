import { useEffect, useState, type ReactNode } from 'react';
import { setSessionExpiredHandler } from '@/shared/api/http-client';
import { ErrorState, Loading } from '@/shared/components/feedback';
import { useResource } from '@/shared/hooks/use-resource';
import { AuthContext, type Auth } from './auth-context';
import { getCurrentUser } from './auth.api';

/** Finds out who is signed in before showing any screen. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: user, error, reload, setData: setUser } = useResource('session', getCurrentUser);
  const [endReason, setEndReason] = useState<Auth['endReason']>(null);

  function endSession(reason: Auth['endReason']) {
    setUser(null);
    setEndReason(reason);
  }

  useEffect(() => setSessionExpiredHandler(() => endSession('expired')));

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (user === undefined) return <Loading label="Abrindo o Contracapa…" />;

  const auth: Auth = {
    user,
    endReason,
    signIn: (nextUser) => {
      setUser(nextUser);
      setEndReason(null);
    },
    signOut: () => endSession('signedOut'),
  };

  return <AuthContext value={auth}>{children}</AuthContext>;
}
