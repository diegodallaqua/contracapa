import { useEffect, useEffectEvent, useRef, useState } from 'react';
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
  /** Loads again without the screen noticing: if it fails, what is already there stays. */
  refresh: () => void;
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
  const pending = useRef<AbortController>(null);
  const refreshing = useRef<AbortController>(null);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    pending.current = controller;

    const settle = (result: Settled<Data>) => {
      if (controller.signal.aborted) return;
      setSettled((previous) => ({ data: previous?.data, ...result }));
      setIsReloading(false);
    };

    loadLatest(controller.signal).then(
      (data) => settle({ key, data }),
      (error: unknown) => settle({ key, error: messageOf(error) }),
    );

    return () => {
      controller.abort();
      refreshing.current?.abort();
    };
  }, [key, attempt]);

  function setData(data: Data) {
    if (key === null) return;
    // What the screen has just learned is newer than an answer that is still on its way.
    pending.current?.abort();
    refreshing.current?.abort();
    setSettled({ key, data });
    setIsReloading(false);
  }

  function refresh() {
    refreshing.current?.abort();
    const controller = new AbortController();
    refreshing.current = controller;

    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setData(data);
      },
      () => undefined,
    );
  }

  const isCurrent = settled?.key === key;

  return {
    data: key === null ? undefined : settled?.data,
    error: isCurrent && !isReloading ? settled.error : undefined,
    isLoading: key !== null && (!isCurrent || isReloading),
    reload: () => {
      setIsReloading(true);
      setAttempt((current) => current + 1);
    },
    refresh,
    setData,
  };
}
