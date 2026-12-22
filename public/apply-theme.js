// Runs before the first paint, so that the dark theme does not flash in light colors.
try {
  const isDark = localStorage.getItem('contracapa-theme') === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
} catch {
  // The browser is blocking the storage: keep the light theme.
}
