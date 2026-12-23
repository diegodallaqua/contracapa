import { useEffect, useEffectEvent, useState } from 'react';
import { messageOf } from '../api/http-client';

interface Settled<Data> {
  key: string;
  data?: Data;
  error?: string;
}

export interface Resource<Data> {
  /** Stays available while it is loaded again, so that the screen does not blink. */
  data: Data | undefined;
  error: string | undefined;
  isLoading: boolean;
  reload: () => void;
  setData: (data: Data) => void;
}

/**
 * Loads data from the API when the component appears and whenever `key` changes, discarding
 * answers that arrive too late. A null key means that there is nothing to load.
 */
export function useResource<Data>(
  key: string | null,
  load: (signal: AbortSignal) => Promise<Data>,
): Resource<Data> {
  const [settled, setSettled] = useState<Settled<Data>>();
  const [attempt, setAttempt] = useState(0);
  const [isReloading, setIsReloading] = useState(false);
  const loadLatest = useEffectEvent(load);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();

    const settle = (result: Settled<Data>) => {
      if (controller.signal.aborted) return;
      setSettled((previous) => ({ data: previous?.data, ...result }));
      setIsReloading(false);
    };

    loadLatest(controller.signal).then(
      (data) => settle({ key, data }),
      (error: unknown) => settle({ key, error: messageOf(error) }),
    );

    return () => controller.abort();
  }, [key, attempt]);

  const isCurrent = settled?.key === key;

  return {
    data: key === null ? undefined : settled?.data,
    error: isCurrent && !isReloading ? settled.error : undefined,
    isLoading: key !== null && (!isCurrent || isReloading),
    reload: () => {
      setIsReloading(true);
      setAttempt((current) => current + 1);
    },
    setData: (data) => {
      if (key !== null) setSettled({ key, data });
    },
  };
}
