import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { segmentClasses, SEGMENTS_CLASSES } from '@/shared/components/control-classes';
import { Page, PageHeading } from '@/shared/components/page';

const SECTIONS = [
  { to: '/painel/livros', label: 'Livros' },
  { to: '/painel/comentarios', label: 'Comentários' },
  { to: '/painel/usuarios', label: 'Usuários' },
];

interface AdminPageProps {
  title: string;
  children: ReactNode;
}

export function AdminPage({ title, children }: AdminPageProps) {
  return (
    <Page
      title={`${title} · Painel`}
      className="mx-auto flex max-w-6xl flex-1 flex-col gap-6 px-5 py-6 md:px-6 md:py-8"
    >
      <PageHeading
        title="Painel administrativo"
        description="Crie, corrija ou exclua livros, comentários e usuários."
      />
      <nav aria-label="Seções do painel" className={`max-w-lg grid-cols-3 ${SEGMENTS_CLASSES}`}>
        {SECTIONS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            viewTransition
            className={({ isActive }) =>
              `flex items-center justify-center ${segmentClasses(isActive)}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      {children}
    </Page>
  );
}
