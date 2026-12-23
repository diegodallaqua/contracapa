import { useSyncExternalStore } from 'react';

const DESKTOP = '(min-width: 64rem)';

/**
 * For the few differences between the phone and the desktop that are not only visual. Everything
 * else is solved with the `lg:` classes, which use this same width.
 */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(DESKTOP);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(DESKTOP).matches,
  );
}
