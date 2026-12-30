import { useSyncExternalStore } from 'react';

const DESKTOP = '(min-width: 64rem)';
const TOUCH = '(pointer: coarse)';

function useMediaQuery(media: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(media);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(media).matches,
  );
}

/**
 * For the few differences between the phone and the desktop that are not only visual. Everything
 * else is solved with the `lg:` classes, which use this same width.
 */
export const useIsDesktop = () => useMediaQuery(DESKTOP);

/** Screens where a field that receives the focus brings a keyboard over the page. */
export const useIsTouchScreen = () => useMediaQuery(TOUCH);
