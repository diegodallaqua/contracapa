import { useEffect, useState, type RefObject } from 'react';

const HEADER_HEIGHT = 60;

/** Tells if any part of the element can be seen below the header. */
export function useIsOnScreen(ref: RefObject<Element | null>): boolean {
  const [isOnScreen, setIsOnScreen] = useState(true);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      (entries) => setIsOnScreen(entries.some(({ isIntersecting }) => isIntersecting)),
      { rootMargin: `-${HEADER_HEIGHT}px 0px 0px` },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return isOnScreen;
}
