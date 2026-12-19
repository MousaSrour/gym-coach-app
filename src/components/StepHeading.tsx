import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

interface StepHeadingProps {
  /** Counted from 0. */
  index: number;
  total: number;
  title: string;
}

/** Progress and title of one step in a form. */
export function StepHeading({ index, total, title }: StepHeadingProps) {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);

  // Every next step starts at the top, also for screen readers.
  useEffect(() => {
    if (index === 0) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);

  return (
    <div>
      <p className="text-sm text-stone-600">{t('common.step', { step: index + 1, total })}</p>
      <div aria-hidden className="my-2 flex gap-1.5">
        {Array.from({ length: total }, (_, position) => (
          <span
            key={position}
            className={`h-1.5 flex-1 rounded-full ${position <= index ? 'bg-brand-700' : 'bg-stone-200'}`}
          />
        ))}
      </div>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
        {title}
      </h2>
    </div>
  );
}
