import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { segmentClasses, SEGMENTS_CLASSES } from '@/shared/components/control-classes';
import type { AuthMode } from './auth-form';

const TABS: { mode: AuthMode; label: string }[] = [
  { mode: 'signup', label: 'Criar conta' },
  { mode: 'login', label: 'Entrar' },
];

interface AuthTabsProps {
  mode: AuthMode;
  onChange: (mode: AuthMode) => void;
  children: ReactNode;
}

export function AuthTabs({ mode, onChange, children }: AuthTabsProps) {
  const id = useId();
  const tabId = (tab: AuthMode) => `${id}-${tab}`;

  /** With only two tabs, both arrows lead to the other one. */
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    const other = mode === 'signup' ? 'login' : 'signup';
    onChange(other);
    document.getElementById(tabId(other))?.focus();
  }

  return (
    <>
      <div
        role="tablist"
        aria-label="Modo de acesso"
        onKeyDown={handleKeyDown}
        className={`mb-6 grid-cols-2 ${SEGMENTS_CLASSES}`}
      >
        {TABS.map((tab) => {
          const isSelected = tab.mode === mode;

          return (
            <button
              key={tab.mode}
              id={tabId(tab.mode)}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${id}-panel`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onChange(tab.mode)}
              className={segmentClasses(isSelected)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={tabId(mode)}>
        {children}
      </div>
    </>
  );
}
