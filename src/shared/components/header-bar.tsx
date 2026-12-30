import type { ReactNode } from 'react';

interface HeaderBarProps {
  children: ReactNode;
  /** Second row, under the main one. */
  navigation?: ReactNode;
}

/** Stays in its place while the screen under it changes. */
export function HeaderBar({ children, navigation }: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-outline-variant bg-surface [view-transition-name:header]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2 md:px-6">
        {children}
      </div>
      {navigation}
    </header>
  );
}
