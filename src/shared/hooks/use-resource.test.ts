import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/http-client';
import { useResource } from './use-resource';

/** A load whose answers arrive in the order that the test chooses. */
function createLoad() {
  const answers = new Map<string, (data: string) => void>();
  const load = (key: string) => () => new Promise<string>((resolve) => answers.set(key, resolve));

  const answer = (key: string) =>
    act(async () => {
      answers.get(key)?.(`data of ${key}`);
      await Promise.resolve();
    });

  return { load, answer };
}

describe('useResource', () => {
  it('loads the data', async () => {
    const { result } = renderHook(() => useResource('a', () => Promise.resolve('data')));
    expect(result.current).toMatchObject({ data: undefined, isLoading: true });

    await waitFor(() => expect(result.current).toMatchObject({ data: 'data', isLoading: false }));
  });

  it('ignores the answer of a search that has already changed', async () => {
    const { load, answer } = createLoad();
    const { result, rerender } = renderHook(({ key }) => useResource(key, load(key)), {
      initialProps: { key: 'old' },
    });

    rerender({ key: 'new' });
    await answer('new');
    await answer('old');

    expect(result.current).toMatchObject({ data: 'data of new', isLoading: false });
  });

  it('keeps the previous data on the screen while it loads the next', async () => {
    const { load, answer } = createLoad();
    const { result, rerender } = renderHook(({ key }) => useResource(key, load(key)), {
      initialProps: { key: 'first' },
    });
    await answer('first');

    rerender({ key: 'second' });

    expect(result.current).toMatchObject({ data: 'data of first', isLoading: true });
  });

  it('keeps what the screen has just learned when an older answer arrives', async () => {
    const { load, answer } = createLoad();
    const { result } = renderHook(() => useResource('a', load('a')));

    act(() => result.current.setData('learned'));
    await answer('a');

    expect(result.current).toMatchObject({ data: 'learned', isLoading: false });
  });

  it('refreshes without the screen noticing', async () => {
    const { load, answer } = createLoad();
    const { result, rerender } = renderHook(({ version }) => useResource('a', load(version)), {
      initialProps: { version: 'first' },
    });
    await answer('first');

    rerender({ version: 'second' });
    act(() => result.current.refresh());
    expect(result.current).toMatchObject({ data: 'data of first', isLoading: false });

    await answer('second');
    expect(result.current).toMatchObject({ data: 'data of second', isLoading: false });
  });

  it('keeps the data when a refresh fails', async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce('data')
      .mockRejectedValueOnce(new ApiError('ANY', 'O servidor falhou.'));
    const { result } = renderHook(() => useResource('a', load));
    await waitFor(() => expect(result.current.data).toBe('data'));

    await act(async () => {
      result.current.refresh();
      await Promise.resolve();
    });

    expect(load).toHaveBeenCalledTimes(2);
    expect(result.current).toMatchObject({ data: 'data', error: undefined, isLoading: false });
  });

  it('ignores a refresh that is older than the last load', async () => {
    const { load, answer } = createLoad();
    const { result, rerender } = renderHook(({ version }) => useResource('a', load(version)), {
      initialProps: { version: 'first' },
    });
    await answer('first');
    rerender({ version: 'refresh' });
    act(() => result.current.refresh());

    rerender({ version: 'reload' });
    act(() => result.current.reload());
    await answer('reload');
    await answer('refresh');

    expect(result.current).toMatchObject({ data: 'data of reload', isLoading: false });
  });

  it('loads nothing without a key', () => {
    const load = vi.fn(() => Promise.resolve('data'));
    const { result } = renderHook(() => useResource(null, load));

    expect(load).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({ data: undefined, isLoading: false });
  });

  it('explains a failure and recovers on another attempt', async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new ApiError('ANY', 'O servidor falhou.'))
      .mockResolvedValueOnce('data');
    const { result } = renderHook(() => useResource('a', load));
    await waitFor(() => expect(result.current.error).toBe('O servidor falhou.'));

    act(() => result.current.reload());
    expect(result.current).toMatchObject({ error: undefined, isLoading: true });

    await waitFor(() => expect(result.current).toMatchObject({ data: 'data', isLoading: false }));
  });
});
