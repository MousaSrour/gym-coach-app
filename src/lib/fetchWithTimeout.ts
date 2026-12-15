const TIMEOUT_MS = 15_000;

/**
 * Gives up on requests that hang, as happens with weak reception in a gym.
 * Without a limit, a ticked set could look saved although it never was.
 */
export const fetchWithTimeout: typeof fetch = (input, init) => {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  return fetch(input, { ...init, signal });
};
