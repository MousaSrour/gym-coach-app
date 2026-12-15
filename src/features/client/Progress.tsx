import { useTranslation } from 'react-i18next';

/** How many of the day's sets are done, as text and as a bar. */
export function Progress({ done, total }: { done: number; total: number }) {
  const { t } = useTranslation();
  const isComplete = done === total;
  return (
    <div className="my-4">
      <p aria-live="polite" className="mb-1.5 font-medium">
        {isComplete ? t('client.allDone') : t('client.progress', { done, total })}
      </p>
      <div aria-hidden className="h-2.5 overflow-hidden rounded-full bg-stone-200">
        <div
          className="h-full rounded-full bg-brand-700 transition-[width]"
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
