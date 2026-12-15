import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { animationPicture, findAnimation } from '@/features/animations/names';
import { youTubeThumbnail } from '@/lib/youtube';
import type { Exercise } from '@/types/models';
import { Difficulty } from './Difficulty';

type Summary = Pick<
  Exercise,
  'name_he' | 'name_en' | 'muscle_group' | 'video_url' | 'equipment' | 'difficulty' | 'animation'
>;

/** Picture, names, muscle group, equipment and difficulty of an exercise, as shown in lists. */
export function ExerciseSummary({ exercise }: { exercise: Summary }) {
  const { t } = useTranslation();
  const animation = findAnimation(exercise.animation);
  const picture = animation
    ? animationPicture(animation)
    : exercise.video_url && youTubeThumbnail(exercise.video_url);
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3 text-start">
      {picture ? (
        <img
          src={picture}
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
        <span className="flex flex-wrap items-center gap-x-2 text-sm text-stone-600">
          {t(`equipment.${exercise.equipment}`)}
          <Difficulty level={exercise.difficulty} />
        </span>
      </span>
    </span>
  );
}
