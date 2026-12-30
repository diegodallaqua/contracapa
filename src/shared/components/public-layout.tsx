import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Brand } from './brand';
import { HeaderBar } from './header-bar';
import { ThemeToggle } from './theme-toggle';

interface PublicLayoutProps {
  /** Shown in the header, before the button of the theme. */
  actions?: ReactNode;
  hasFooter?: boolean;
  children: ReactNode;
}

/** Header and footer of the pages that open without an account. */
export function PublicLayout({ actions, hasFooter = true, children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <HeaderBar>
        <Link to="/" className="flex min-h-11 items-center gap-2">
          <Brand isCompactOnPhones={Boolean(actions)} />
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          {actions}
          <ThemeToggle isCompactOnPhones />
        </div>
      </HeaderBar>

      {children}

      {hasFooter && (
        <footer className="px-5 py-6 text-center text-label-sm text-on-surface-muted">
          Leituras em domínio público · Sem algoritmo, sem spoilers
        </footer>
      )}
    </div>
  );
}
