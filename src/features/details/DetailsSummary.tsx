import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDate, yearsBetween } from '@/lib/dates';
import { useToday } from '@/lib/useToday';
import { todayInIsrael } from '@/lib/weekdays';
import { isComplete, type ClientAnswers } from './api';
import { DeclarationText } from './DeclarationText';
import { HEALTH_TOPICS } from './questions';

/** All the answers on one page, for the client and for their coach. */
export function DetailsSummary({ answers }: { answers: ClientAnswers }) {
  const { details, weight, declaration } = answers;
  const { t, i18n } = useTranslation();
  const today = useToday();
  const date = (value: string, year = false) => formatDate(value, i18n.language, { year });

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Section title={t('details.health')}>
          {HEALTH_TOPICS.map((topic) => (
            <Answer key={topic} label={t(`details.${topic}`)} isImportant={!!details[topic]}>
              {details[topic] || t('details.none')}
            </Answer>
          ))}
          {details.other_notes && (
            <Answer label={t('details.otherNotesShort')} isImportant>
              {details.other_notes}
            </Answer>
          )}
        </Section>
        <div className="space-y-4">
          <Section title={t('details.body')}>
            <Answer label={t('details.age')}>{yearsBetween(details.birth_date, today)}</Answer>
            <Answer label={t('details.birthDate')}>{date(details.birth_date, true)}</Answer>
            <Answer label={t('details.height')}>{details.height_cm}</Answer>
            {weight && (
              <Answer label={t('details.weightOn', { date: date(weight.measured_on) })}>
                {weight.weight_kg}
              </Answer>
            )}
          </Section>
          <Section title={t('details.training')}>
            <Answer label={t('details.goalShort')}>{t(`details.goals.${details.goal}`)}</Answer>
            <Answer label={t('details.experienceShort')}>
              {t(`details.experiences.${details.experience}`)}
            </Answer>
            <Answer label={t('details.daysPerWeekShort')}>
              {t('details.days', { count: details.days_per_week })}
            </Answer>
            <Answer label={t('details.placeShort')}>{t(`details.places.${details.place}`)}</Answer>
            {details.home_equipment && (
              <Answer label={t('details.homeEquipmentShort')}>{details.home_equipment}</Answer>
            )}
          </Section>
        </div>
      </div>
      <p className="mt-4 text-sm text-stone-600">
        {t('details.updated', { date: date(todayInIsrael(new Date(details.updated_at)), true) })}
      </p>
      <p className="mt-1 text-sm text-stone-600">
        {declaration
          ? t('details.declarationAccepted', {
              date: date(todayInIsrael(new Date(declaration.accepted_at)), true),
            })
          : t('details.declarationMissing')}
      </p>
      {isComplete(answers) && (
        <details className="mt-2 rounded-xl border border-stone-200 bg-white">
          <summary className="flex min-h-11 cursor-pointer items-center px-4 font-medium text-brand-800 -outline-offset-2 outline-brand-700 focus-visible:outline-2">
            {t('details.declarationRead')}
          </summary>
          <div className="px-4 pb-4">
            <DeclarationText birthDate={details.birth_date} />
          </div>
        </details>
      )}
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      <dl className="space-y-3">{children}</dl>
    </section>
  );
}

interface AnswerProps {
  label: string;
  /** Stands out, so a health issue is not overlooked between the "none" answers. */
  isImportant?: boolean;
  children: ReactNode;
}

function Answer({ label, isImportant = false, children }: AnswerProps) {
  return (
    <div className={isImportant ? 'rounded-lg border border-amber-300 bg-amber-50 p-3' : ''}>
      <dt className="text-sm text-stone-600">{label}</dt>
      <dd className="font-medium break-words whitespace-pre-line">
        <bdi>{children}</bdi>
      </dd>
    </div>
  );
}
