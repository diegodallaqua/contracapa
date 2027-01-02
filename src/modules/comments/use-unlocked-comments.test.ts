import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/http-client';
import { useResource } from '@/shared/hooks/use-resource';
import type { Discussion } from './comments.api';
import { useUnlockedComments } from './use-unlocked-comments';

const discussionWith = (...ids: number[]): Discussion => ({
  review: null,
  comments: ids.map((id) => ({
    id,
    authorName: 'Rafael Nogueira',
    isOwn: false,
    page: id,
    position: 0.5,
    text: 'Um comentário.',
    createdAt: '2026-10-12T12:00:00.000Z',
  })),
  lockedCount: 0,
});

/** Opens the discussion with the comments 1 and 2. The test chooses the next answers. */
async function openDiscussion() {
  const load = vi
    .fn<() => Promise<Discussion>>()
    .mockRejectedValue(new ApiError('ANY', 'O servidor falhou.'))
    .mockResolvedValueOnce(discussionWith(1, 2));

  const { result } = renderHook(() => {
    const discussion = useResource('discussion', load);
    return { discussion, ...useUnlockedComments(discussion) };
  });
  await waitFor(() => expect(result.current.discussion.isLoading).toBe(false));

  return {
    load,
    result,
    unlocked: () => [...result.current.unlocked],
    /** Saves a page, or tries again, and waits for the answer. */
    loadAfter: async (action: () => void) => {
      act(action);
      await waitFor(() => expect(result.current.discussion.isLoading).toBe(false));
    },
  };
}

describe('useUnlockedComments', () => {
  it('finds the comments that were not there before the new page', async () => {
    const { load, result, unlocked, loadAfter } = await openDiscussion();
    expect(unlocked()).toEqual([]);

    load.mockResolvedValueOnce(discussionWith(1, 2, 3, 4));
    await loadAfter(() => result.current.unlockComments());
    expect(unlocked()).toEqual([3, 4]);

    load.mockResolvedValueOnce(discussionWith(1, 2, 3, 4, 5));
    await loadAfter(() => result.current.unlockComments());
    expect(unlocked()).toEqual([5]);
  });

  it('does not count what others write', async () => {
    const { result, unlocked } = await openDiscussion();

    act(() => result.current.discussion.setData(discussionWith(1, 2, 3)));

    expect(unlocked()).toEqual([]);
  });

  it('still knows which ones they are after a failure', async () => {
    const { load, result, unlocked, loadAfter } = await openDiscussion();

    await loadAfter(() => result.current.unlockComments());
    expect(result.current.discussion.error).toBe('O servidor falhou.');
    expect(unlocked()).toEqual([]);

    load.mockResolvedValueOnce(discussionWith(1, 2, 3));
    await loadAfter(() => result.current.discussion.reload());
    expect(unlocked()).toEqual([3]);
  });
});
