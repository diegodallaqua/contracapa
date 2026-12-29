import { useTheme } from '../hooks/use-theme';
import { Icon } from './icon';

/** Shows only the icon on phones, unless there is room for the text. */
export function ThemeToggle({ isCompactOnPhones = false }: { isCompactOnPhones?: boolean }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Tema claro' : 'Tema escuro';
  const pill = 'min-h-11 px-4 border border-outline-variant bg-surface';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Mudar para ${label.toLowerCase()}`}
      className={`inline-flex items-center justify-center gap-1 rounded-full text-on-surface transition-colors hover:bg-surface-container ${
        isCompactOnPhones
          ? 'size-11 md:size-auto md:min-h-11 md:border md:border-outline-variant md:px-4'
          : pill
      }`}
    >
      <Icon
        name={isDark ? 'light_mode' : 'dark_mode'}
        className={isCompactOnPhones ? 'size-5.5 md:size-5' : 'size-5'}
      />
      <span className={`text-label-md ${isCompactOnPhones ? 'hidden md:inline' : ''}`}>
        {label}
      </span>
    </button>
  );
}
