import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { MAIN_ID } from '@/shared/components/page';

const focusContent = () => document.getElementById(MAIN_ID)?.focus({ preventScroll: true });

/** Navigation inside the site behaves like a page load for those who use a keyboard. */
export function RootLayout() {
  const { key } = useLocation();
  const previousKey = useRef(key);

  useEffect(() => {
    if (key !== previousKey.current) focusContent();
    previousKey.current = key;
  }, [key]);

  return (
    <>
      <a
        href={`#${MAIN_ID}`}
        onClick={(event) => {
          event.preventDefault();
          focusContent();
        }}
        className="sr-only z-30 rounded bg-surface px-4 py-2 text-label-lg text-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Pular para o conteúdo
      </a>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
