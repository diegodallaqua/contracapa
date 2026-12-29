import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { handlers, resetClub } from './fake-api';

/** Answers the requests of the integration tests. An address without a handler is an error. */
export const server = setupServer(...handlers);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(resetClub);
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
