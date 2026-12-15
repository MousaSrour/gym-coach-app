import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ExerciseAnimation } from '@/features/animations/ExerciseAnimation';
import { squat } from '@/features/animations/squat';

/** A page for judging animations during development. Not part of the published app. */
export function PreviewPage() {
  const { t } = useTranslation();
  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('animation.squat.name')}</h1>
        <LanguageSwitcher />
      </header>
      <ExerciseAnimation motion={squat} />
    </main>
  );
}
