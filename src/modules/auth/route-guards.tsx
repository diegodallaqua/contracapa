import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { ErrorState, Loading } from '@/shared/components/feedback';
import { useAuth } from './auth-context';
import { wasSignedIn } from './session-hint';

interface LoginState {
  from?: string;
}

/** Asks for a login and then brings the reader back, unless they have just left on purpose. */
export function RequireAuth() {
  const { user, endReason } = useAuth();
  const { pathname } = useLocation();
  if (user) return <Outlet />;
  if (user === undefined) return <SessionCheck />;

  const state: LoginState = { from: endReason === 'signedOut' ? undefined : pathname };
  return <Navigate to="/entrar" replace state={state} />;
}

/** New visitors do not wait for the server, which may take a while to wake up. */
export function RequireGuest() {
  const { user } = useAuth();
  const { from = '/estante' } = (useLocation().state ?? {}) as LoginState;
  const [isReturning] = useState(wasSignedIn);
  if (user) return <Navigate to={from} replace />;

  return user === undefined && isReturning ? <SessionCheck /> : <Outlet />;
}

export function RequireAdmin() {
  const { user } = useAuth();
  return user?.type === 'admin' ? <Outlet /> : <Navigate to="/estante" replace />;
}

function SessionCheck() {
  const { error, retry } = useAuth();
  return error ? (
    <ErrorState message={error} onRetry={retry} />
  ) : (
    <Loading label="Abrindo o Contracapa…" />
  );
}
