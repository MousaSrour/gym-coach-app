import { QueryClient } from '@tanstack/react-query';

// networkMode "always": without a connection, requests fail right away with a
// clear message instead of waiting silently until the phone is back online.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});
