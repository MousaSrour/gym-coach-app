import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { BackLink } from '@/components/BackLink';
import { buttonClass } from '@/components/buttonClass';
import { Icon } from '@/components/Icon';
import { LoadError } from '@/components/LoadError';
import { Spinner } from '@/components/Spinner';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { LazyAnimation } from '@/features/animations/LazyAnimation';
import { Difficulty } from '@/features/exercises/Difficulty';
import { AddedBy } from '@/features/plans/AddedBy';
import { PrescriptionTags } from '@/features/plans/PrescriptionTags';
import { formatDate } from '@/lib/dates';
import { youTubeId } from '@/lib/youtube';
import { DayUnavailable } from './DayUnavailable';
import { SetRow } from './SetRow';
import { useWorkouts } from './useWorkouts';
import { dayPath, isLoggable, isVisible, logsOf, planDayOn } from './workouts';

/** How to do one planned exercise, and a row per set to fill in. */
export function ExercisePage() {
  const { t, i18n } = useTranslation();
  const { date = '', itemId } = useParams();
  const { data, error, retry, today, logSet } = useWorkouts();
  if (!isVisible(date, today)) return <DayUnavailable />;
  if (!data) return error ? <LoadError error={error} onRetry={retry} /> : <Spinner />;

  const items = planDayOn(data.days, data.schedule, date)?.items ?? [];
  const index = items.findIndex(({ id }) => id === itemId);
  const item = items[index];
  if (!item) return <DayUnavailable />;

  const next = items[index + 1];
  const { exercise } = item;
  const logs = logsOf(data.logs, item, date);
  const canLog = isLoggable(date, today);

  return (
    <article className="mx-auto max-w-2xl">
      <BackLink to={dayPath(date, today)}>
        {formatDate(date, i18n.language, { weekday: true })}
      </BackLink>
      <h1 className="text-2xl font-bold">
        <bdi lang="he">{exercise.name_he}</bdi>
      </h1>
      <p className="text-stone-600">
        {exercise.name_en && (
          <>
            <bdi lang="en">{exercise.name_en}</bdi>
            {' · '}
          </>
        )}
        {t(`muscleGroups.${exercise.muscle_group}`)}
      </p>
      <p className="text-stone-600">
        {t(`equipment.${exercise.equipment}`)}
        {' · '}
        {t('exercises.difficulty')} <Difficulty level={exercise.difficulty} />
      </p>
      <PrescriptionTags prescription={item} />
      <AddedBy coach={item.added_by_coach} />

      <div className="mt-4 empty:hidden">
        <LazyAnimation name={exercise.animation} />
      </div>

      {exercise.video_url && (
        <div className="mt-4">
          {youTubeId(exercise.video_url) ? (
            <YouTubePlayer url={exercise.video_url} title={exercise.name_he} />
          ) : (
            <a
              href={exercise.video_url}
              target="_blank"
              rel="noreferrer"
              className={buttonClass('secondary')}
            >
              {t('client.watchVideo')}
            </a>
          )}
        </div>
      )}

      {exercise.description && (
        <section className="mt-6">
          <h2 className="text-lg font-bold">{t('exercises.description')}</h2>
          <p dir="auto" className="mt-1 leading-relaxed whitespace-pre-line">
            {exercise.description}
          </p>
        </section>
      )}

      <section className="mt-6" aria-labelledby="sets-heading">
        <h2 id="sets-heading" className="text-lg font-bold">
          {t('plan.setsLabel')}
        </h2>
        <p className="mb-3 text-sm text-stone-600">
          {t(canLog ? 'client.setsHint' : date > today ? 'client.futureDay' : 'client.oldDay')}
        </p>
        <ol className="space-y-3">
          {Array.from({ length: item.sets }, (_, setIndex) => {
            const setNumber = setIndex + 1;
            return (
              <SetRow
                // Fresh inputs when moving on to another exercise.
                key={`${item.id}-${setNumber}`}
                item={item}
                setNumber={setNumber}
                log={logs.find((log) => log.set_number === setNumber)}
                canLog={canLog}
                onLog={(result) =>
                  logSet.mutateAsync({
                    set: { plan_exercise_id: item.id, performed_on: date, set_number: setNumber },
                    result,
                  })
                }
              />
            );
          })}
        </ol>
      </section>

      {next && (
        <Link
          to={`/day/${date}/exercise/${next.id}`}
          replace
          className={`${buttonClass('secondary')} mt-6 w-full`}
        >
          <span>
            {t('client.next')} <bdi lang="he">{next.exercise.name_he}</bdi>
          </span>
          <Icon name="forward" />
        </Link>
      )}
    </article>
  );
}
