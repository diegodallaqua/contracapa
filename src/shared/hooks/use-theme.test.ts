import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useTheme } from './use-theme';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useTheme', () => {
  it('starts with the theme that is already on the page', () => {
    document.documentElement.classList.add('dark');

    expect(renderHook(useTheme).result.current.isDark).toBe(true);
  });

  it('changes and remembers the theme', () => {
    const { result } = renderHook(useTheme);

    act(() => result.current.toggleTheme());

    expect(result.current.isDark).toBe(true);
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('contracapa-theme')).toBe('dark');
  });

  it('still changes when the browser blocks the storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    const { result } = renderHook(useTheme);

    act(() => result.current.toggleTheme());

    expect(document.documentElement).toHaveClass('dark');
  });
});
