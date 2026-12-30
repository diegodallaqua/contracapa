import { act } from '@testing-library/react';

const connections = new Set<FakeEventSource>();

/** jsdom has no EventSource, so each test says what happens to the connection. */
export class FakeEventSource {
  readonly url: string;
  onopen?: () => void;
  onmessage?: (message: { data: string }) => void;
  onerror?: () => void;

  constructor(url: string) {
    this.url = url;
    connections.add(this);
  }

  close() {
    connections.delete(this);
  }
}

export const openConnections = (): FakeEventSource[] => [...connections];

const onEach = (action: (connection: FakeEventSource) => void) =>
  act(() => [...connections].forEach(action));

export const connectionOpens = () => onEach((connection) => connection.onopen?.());
export const connectionFails = () => onEach((connection) => connection.onerror?.());
export const serverSays = (data: 'changed' | 'alive') =>
  onEach((connection) => connection.onmessage?.({ data }));
