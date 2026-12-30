import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { logout } from '@/modules/auth/auth.api';
import { useAuth, useCurrentUser } from '@/modules/auth/auth-context';
import { messageOf } from '@/shared/api/http-client';
import { Brand } from '@/shared/components/brand';
import { HeaderBar } from '@/shared/components/header-bar';
import { ThemeToggle } from '@/shared/components/theme-toggle';

const LINKS = [
  { to: '/estante', label: 'Minha estante' },
  { to: '/adicionar-livro', label: 'Adicionar livro' },
];
const ADMIN_LINK = { to: '/painel', label: 'Painel' };

/** Header, navigation and footer around the screens of the club. */
export function AppLayout() {
  const user = useCurrentUser();
  const links = user.type === 'admin' ? [...LINKS, ADMIN_LINK] : LINKS;

  return (
    <div className="flex min-h-dvh flex-col">
      <HeaderBar
        navigation={
          <nav
            aria-label="Navegação principal móvel"
            className="grid auto-cols-fr grid-flow-col border-t border-outline-variant md:hidden"
          >
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                viewTransition
                className={({ isActive }) =>
                  `flex min-h-11 items-center justify-center text-label-md ${
                    isActive ? 'border-b-2 border-primary text-primary' : 'text-on-surface-muted'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        }
      >
        <Link to="/estante" viewTransition className="flex min-h-11 items-center gap-2">
          <Brand />
        </Link>
        <nav aria-label="Navegação principal" className="hidden items-center gap-2 md:flex">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              viewTransition
              className={({ isActive }) =>
                `inline-flex min-h-11 items-center rounded px-4 text-label-lg ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-muted transition-colors hover:text-on-surface'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 md:gap-2">
          <ThemeToggle isCompactOnPhones />
          <SignOutButton />
        </div>
      </HeaderBar>

      <Outlet />

      {user.type !== 'demo' && (
        <footer className="border-t border-outline-variant">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2 text-label-md text-on-surface-muted md:px-6">
            <span className="min-w-0 truncate">Conectado como {user.name}</span>
            <Link
              to="/conta"
              viewTransition
              className="inline-flex min-h-11 shrink-0 items-center text-primary hover:underline"
            >
              Minha conta
            </Link>
          </div>
        </footer>
      )}
    </div>
  );
}

function SignOutButton() {
  const { signOut } = useAuth();
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string>();

  async function handleClick() {
    if (isLeaving) return;

    setIsLeaving(true);
    setError(undefined);
    try {
      await logout();
      signOut();
    } catch (cause) {
      // Only the server can discard the cookie, so the reader is still signed in.
      setError(`Você continua conectado. ${messageOf(cause)}`);
      setIsLeaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Sair da conta"
        aria-disabled={isLeaving || undefined}
        onClick={handleClick}
        className="touch-target inline-flex min-h-11 items-center justify-center rounded px-2 text-label-md text-primary hover:underline"
      >
        Sair
      </button>
      {error && (
        <p
          role="alert"
          className="fixed inset-x-5 bottom-5 mx-auto max-w-md rounded-md bg-error p-4 text-label-md text-on-error"
        >
          {error}
        </p>
      )}
    </>
  );
}
