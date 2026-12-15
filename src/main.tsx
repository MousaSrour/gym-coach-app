import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@/i18n';
import './index.css';
import { CrashPage } from '@/app/errorPages';
import { SetupNeeded } from '@/app/SetupNeeded';
import { FullPageSpinner } from '@/components/Spinner';
import { readEnv } from '@/lib/env';

// Loaded lazily because it creates the Supabase client, which needs the env.
// If the download fails, people see an explanation instead of a blank page.
const App = lazy(() => import('@/app/App').catch(() => ({ default: CrashPage })));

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
