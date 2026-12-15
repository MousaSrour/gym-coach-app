import { useTranslation } from 'react-i18next';
import { DIFFICULTIES } from './filterExercises';

/** Five dots, as many filled as the exercise is difficult. */
export function Difficulty({ level }: { level: number }) {
  const { t } = useTranslation();
  return (
    <span
      role="img"
      aria-label={t('exercises.difficultyOf', { level })}
      title={t('exercises.difficultyOf', { level })}
      className="inline-flex gap-1 align-middle"
    >
      {DIFFICULTIES.map((step) => (
        <span
          key={step}
          className={`size-2 rounded-full ${step <= level ? 'bg-brand-700' : 'bg-stone-300'}`}
        />
      ))}
    </span>
  );
}
