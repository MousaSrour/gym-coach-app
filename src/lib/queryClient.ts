import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { reportRequestError } from './errorReports';

// networkMode "always": without a connection, requests fail right away with a
// clear message instead of waiting silently until the phone is back online.
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: reportRequestError }),
  mutationCache: new MutationCache({ onError: reportRequestError }),
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});
