import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './auth-context';

interface LoginState {
  from?: string;
}

/** Asks for a login and then brings the reader back, unless they have just left on purpose. */
export function RequireAuth() {
  const { user, endReason } = useAuth();
  const { pathname } = useLocation();
  if (user) return <Outlet />;

  const state: LoginState = { from: endReason === 'signedOut' ? undefined : pathname };
  return <Navigate to="/entrar" replace state={state} />;
}

export function RequireGuest() {
  const { user } = useAuth();
  const { from = '/estante' } = (useLocation().state ?? {}) as LoginState;

  return user ? <Navigate to={from} replace /> : <Outlet />;
}

export function RequireAdmin() {
  const { user } = useAuth();
  return user?.type === 'admin' ? <Outlet /> : <Navigate to="/estante" replace />;
}
