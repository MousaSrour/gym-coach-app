import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@/i18n';
import './index.css';
import { SetupNeeded } from '@/app/SetupNeeded';
import { FullPageSpinner } from '@/components/Spinner';
import { readEnv } from '@/lib/env';

// Loaded lazily because it creates the Supabase client, which needs the env.
const App = lazy(() => import('@/app/App'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {readEnv() ? (
      <Suspense fallback={<FullPageSpinner />}>
        <App />
      </Suspense>
    ) : (
      <SetupNeeded />
    )}
  </StrictMode>,
);
