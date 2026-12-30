import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  connectionFails,
  connectionOpens,
  openConnections,
  serverSays,
} from '../../../tests/support/event-source';
import { useDiscussionUpdates } from './use-discussion-updates';

let visibility: DocumentVisibilityState;

beforeEach(() => {
  vi.useFakeTimers();
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function follow() {
  const refresh = vi.fn();
  return { refresh, ...renderHook(() => useDiscussionUpdates(10, refresh)) };
}

function setVisibility(state: DocumentVisibilityState) {
  visibility = state;
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

describe('useDiscussionUpdates', () => {
  it('refreshes when it starts to listen and at every change', () => {
    const { refresh } = follow();
    expect(openConnections()).toMatchObject([{ url: '/api/readings/10/comments/events' }]);

    connectionOpens();
    expect(refresh).toHaveBeenCalledTimes(1);

    serverSays('changed');
    serverSays('alive');
    serverSays('changed');
    expect(refresh).toHaveBeenCalledTimes(3);
  });

  it('connects again after a failure', () => {
    follow();
    connectionFails();
    expect(openConnections()).toHaveLength(0);

    vi.advanceTimersByTime(5_000);
    expect(openConnections()).toHaveLength(1);
  });

  it('replaces a connection that has gone silent', () => {
    follow();
    const [first] = openConnections();

    vi.advanceTimersByTime(60_000);
    serverSays('alive');
    vi.advanceTimersByTime(60_000);
    expect(openConnections()[0]).toBe(first);

    vi.advanceTimersByTime(30_000);
    const [second] = openConnections();
    expect(second).not.toBe(first);

    vi.advanceTimersByTime(90_000);
    expect(openConnections()).toHaveLength(1);
    expect(openConnections()[0]).not.toBe(second);
  });

  it('only listens while the page is visible', () => {
    follow();

    setVisibility('hidden');
    expect(openConnections()).toHaveLength(0);

    setVisibility('visible');
    expect(openConnections()).toHaveLength(1);
  });

  it('stops when the reader leaves, even between two attempts', () => {
    const { unmount } = follow();
    connectionFails();

    unmount();
    vi.advanceTimersByTime(600_000);

    expect(openConnections()).toHaveLength(0);
  });
});
