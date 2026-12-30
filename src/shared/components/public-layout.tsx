import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Brand } from './brand';
import { HeaderBar } from './header-bar';
import { ThemeToggle } from './theme-toggle';

/** Header and footer of the pages that open without an account. */
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <HeaderBar>
        <Link to="/" className="flex min-h-11 items-center gap-2">
          <Brand />
        </Link>
        <ThemeToggle isCompactOnPhones />
      </HeaderBar>

      {children}

      <footer className="px-5 py-6 text-center text-label-sm text-on-surface-muted">
        Leituras em domínio público · Sem algoritmo, sem spoilers
      </footer>
    </div>
  );
}
