import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { IconButton } from '@/components/IconButton';
import { LoadError } from '@/components/LoadError';
import { Message } from '@/components/Message';
import { Spinner } from '@/components/Spinner';
import { useCoachClient } from '@/features/clients/coachClient';
import { addDays, formatDate, isDate, weekStart } from '@/lib/dates';
import { useToday } from '@/lib/useToday';
import { useClientHistory } from './api';
import { ExerciseHistoryCard } from './ExerciseHistoryCard';
import { groupHistory } from './groupHistory';

/** What a client completed, one week at a time. The coach can only look. */
export function HistoryPage() {
  const { t, i18n } = useTranslation();
  const { client } = useCoachClient();
  const [params, setParams] = useSearchParams();
  const thisWeek = weekStart(useToday());
  const requested = params.get('week') ?? '';
  const from = isDate(requested) && requested < thisWeek ? weekStart(requested) : thisWeek;
  const to = addDays(from, 6);
  const history = useClientHistory(client.id, { from, to });
  const showWeek = (week: string) => setParams({ week }, { replace: true });

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-2">
        <IconButton
          icon="back"
          label={t('history.previousWeek')}
          onClick={() => showWeek(addDays(from, -7))}
        />
        <h2 aria-live="polite" className="text-center text-lg font-bold">
          {t('history.weekRange', {
            from: formatDate(from, i18n.language),
            to: formatDate(to, i18n.language),
          })}
        </h2>
        <IconButton
          icon="forward"
          label={t('history.nextWeek')}
          disabled={from === thisWeek}
          onClick={() => showWeek(addDays(from, 7))}
        />
      </div>

      {history.isPending ? (
        <Spinner />
      ) : history.isError ? (
        <LoadError error={history.error} onRetry={history.refetch} />
      ) : history.data.length === 0 ? (
        <Message title={t('history.emptyTitle')} body={t('history.emptyBody')} />
      ) : (
        <div className="space-y-6">
          {groupHistory(history.data).map((day) => (
            <section key={day.date}>
              <h3 className="mb-2 font-bold">
                {formatDate(day.date, i18n.language, { weekday: true })}
                {day.title && (
                  <>
                    {' – '}
                    <bdi>{day.title}</bdi>
                  </>
                )}
              </h3>
              <ul className="grid gap-3 md:grid-cols-2">
                {day.exercises.map((exercise) => (
                  <ExerciseHistoryCard key={exercise.key} sets={exercise.sets} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
