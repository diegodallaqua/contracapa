import { useState } from 'react';

const STORAGE_KEY = 'contracapa-theme';

/** The saved theme is applied by `public/apply-theme.js` before React starts. */
export function useTheme() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  function toggleTheme() {
    const willBeDark = !isDark;
    document.documentElement.classList.toggle('dark', willBeDark);
    setIsDark(willBeDark);

    try {
      localStorage.setItem(STORAGE_KEY, willBeDark ? 'dark' : 'light');
    } catch {
      // The browser is blocking the storage: the choice lasts until the page is closed.
    }
  }

  return { isDark, toggleTheme };
}
