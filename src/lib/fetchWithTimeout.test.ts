import { afterEach, expect, it, vi } from 'vitest';
import { dbErrorKey } from './errors';
import { fetchWithTimeout } from './fetchWithTimeout';

afterEach(() => void vi.restoreAllMocks());

it('gives up on a request that hangs and reports a connection problem', async () => {
  const timeout = new AbortController();
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(timeout.signal);
  vi.spyOn(globalThis, 'fetch').mockImplementation(
    (_input, init) =>
      new Promise((_resolve, reject) => {
        init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason as Error));
      }),
  );

  const error = fetchWithTimeout('https://example.test').catch((reason: unknown) => reason);
  timeout.abort(new DOMException('Timed out', 'TimeoutError'));

  expect(dbErrorKey(await error)).toBe('errors.network');
});
