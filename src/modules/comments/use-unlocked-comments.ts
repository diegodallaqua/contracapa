import { useState } from 'react';
import type { Resource } from '@/shared/hooks/use-resource';
import type { Discussion } from './comments.api';

const NONE: ReadonlySet<number> = new Set();
const idsOf = ({ comments }: Discussion) => comments.map(({ id }) => id);

/**
 * Tells which comments the last progress has unlocked. The server does not say which ones they are,
 * so they are the ones that were not there before. What arrives in real time does not count.
 */
export function useUnlockedComments({ data, error, isLoading, reload }: Resource<Discussion>) {
  /** What the reader could already see, until the answer to the new progress arrives. */
  const [known, setKnown] = useState<ReadonlySet<number> | null>(null);
  const [unlocked, setUnlocked] = useState(NONE);

  if (known && data && !isLoading && !error) {
    setKnown(null);
    setUnlocked(new Set(idsOf(data).filter((id) => !known.has(id))));
  }

  return {
    unlocked,
    /** Loads the discussion again after a new progress. */
    unlockComments: () => {
      if (data) setKnown(new Set(idsOf(data)));
      reload();
    },
  };
}
