import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { youTubeThumbnail } from '@/lib/youtube';
import type { Exercise } from '@/types/models';

type Summary = Pick<Exercise, 'name_he' | 'name_en' | 'muscle_group' | 'video_url'>;

/** Picture, names and muscle group of an exercise, as shown in lists. */
export function ExerciseSummary({ exercise }: { exercise: Summary }) {
  const { t } = useTranslation();
  const thumbnail = exercise.video_url && youTubeThumbnail(exercise.video_url);
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3 text-start">
      {thumbnail ? (
        <img
          src={thumbnail}
          alt=""
          loading="lazy"
          className="h-12 w-20 shrink-0 rounded-lg bg-stone-200 object-cover"
        />
      ) : (
        <span className="grid h-12 w-20 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
          <Icon name="dumbbell" />
        </span>
      )}
      <span className="min-w-0">
        <span className="block font-semibold">
          <bdi lang="he">{exercise.name_he}</bdi>
        </span>
        <span className="block text-sm text-stone-600">
          {exercise.name_en && (
            <>
              <bdi lang="en">{exercise.name_en}</bdi>
              {' · '}
            </>
          )}
          {t(`muscleGroups.${exercise.muscle_group}`)}
        </span>
      </span>
    </span>
  );
}
