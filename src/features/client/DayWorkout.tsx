import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { Spinner } from '@/components/Spinner';
import { dbErrorKey } from '@/lib/errors';
import { Progress } from './Progress';
import { useWorkouts } from './useWorkouts';
import { WorkoutItemCard } from './WorkoutItemCard';
import { isLoggable, logsOf, planDayOn, progressOf } from './workouts';

/** Everything planned for one date, with a tick for every set. */
export function DayWorkout({ date }: { date: string }) {
  const { t } = useTranslation();
  const { data, error, retry, today, logSet } = useWorkouts();
  if (!data) return error ? <LoadError error={error} onRetry={retry} /> : <Spinner />;

  const day = planDayOn(data.days, data.schedule, date);
  const items = day?.items ?? [];
  const canLog = isLoggable(date, today);

  return (
    <>
      {day?.title && (
        <h2 className="text-xl font-bold">
          <bdi>{day.title}</bdi>
        </h2>
      )}
      {day?.notes && (
        <p dir="auto" className="mt-1 whitespace-pre-line text-stone-600">
          {day.notes}
        </p>
      )}
      {items.length === 0 ? (
        <Message title={t('client.restTitle')} body={t('client.restBody')} />
      ) : (
        <>
          <Progress {...progressOf(data.logs, items, date)} />
          {!canLog && (
            <p className="mb-4 rounded-xl bg-stone-100 px-4 py-3 text-stone-700">
              {t(date > today ? 'client.futureDay' : 'client.oldDay')}
            </p>
          )}
          {logSet.error && (
            <div className="mb-4">
              <Alert>{t(dbErrorKey(logSet.error))}</Alert>
            </div>
          )}
          <ol className="space-y-3">
            {items.map((item) => (
              <WorkoutItemCard
                key={item.id}
                item={item}
                date={date}
                logs={logsOf(data.logs, item, date)}
                canLog={canLog}
                onLog={logSet.mutate}
              />
            ))}
          </ol>
        </>
      )}
    </>
  );
}
