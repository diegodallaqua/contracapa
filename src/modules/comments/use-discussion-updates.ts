import { useEffect, useEffectEvent } from 'react';
import { useIsPageVisible } from '@/shared/hooks/use-is-page-visible';
import { followDiscussion } from './comments.api';

const RETRY_IN_MS = 5_000;

/** The API gives a sign of life every 30 seconds. After three times that, nobody is there. */
const SILENCE_LIMIT_IN_MS = 90_000;

/**
 * Calls `refresh` whenever somebody changes the discussion. The notice carries no content: the
 * server decides again what this reader can see. Nobody listens while the page is hidden.
 */
export function useDiscussionUpdates(readingId: number, refresh: () => void): void {
  const isVisible = useIsPageVisible();
  const refreshLatest = useEffectEvent(refresh);

  useEffect(() => {
    if (!isVisible) return;
    let connection: EventSource;
    let nextAttempt: number;

    function connect() {
      connection = followDiscussion(readingId);
      reconnectIn(SILENCE_LIMIT_IN_MS);

      // Something may have changed while nobody was listening.
      connection.onopen = () => refreshLatest();
      connection.onmessage = ({ data }) => {
        reconnectIn(SILENCE_LIMIT_IN_MS);
        if (data === 'changed') refreshLatest();
      };
      connection.onerror = () => {
        connection.close();
        reconnectIn(RETRY_IN_MS);
        // The list still works without the connection, and tells when the session has ended.
        refreshLatest();
      };
    }

    function reconnectIn(delay: number) {
      window.clearTimeout(nextAttempt);
      nextAttempt = window.setTimeout(() => {
        connection.close();
        connect();
      }, delay);
    }

    connect();
    return () => {
      connection.close();
      window.clearTimeout(nextAttempt);
    };
  }, [readingId, isVisible]);
}
