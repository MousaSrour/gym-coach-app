import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@/components/Spinner';
import { findAnimation } from './names';

// Without the animation the rest of the page is still useful, so a failed
// download shows a message instead of the error page.
const AnimationByName = lazy(() =>
  import('./AnimationByName').catch(() => ({ default: LoadFailed })),
);

function LoadFailed() {
  const { t } = useTranslation();
  return <p className="text-stone-600">{t('animation.loadFailed')}</p>;
}

/** Downloads and plays an animation. Shows nothing when the exercise has none. */
export function LazyAnimation({ name }: { name: string | null }) {
  const animation = findAnimation(name);
  if (!animation) return null;
  return (
    <Suspense fallback={<Spinner />}>
      <AnimationByName name={animation} />
    </Suspense>
  );
}
