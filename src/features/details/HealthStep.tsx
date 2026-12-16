import { useTranslation } from 'react-i18next';
import { ChoiceField } from '@/components/ChoiceField';
import { TextAreaField } from '@/components/TextField';
import { hasField, NO_YES } from './draft';
import { HEALTH_TOPICS } from './questions';
import type { StepProps } from './step';

/** The questions appear once the client has agreed to share the answers. */
export function HealthStep({ draft, fieldProps, hasConsent }: StepProps) {
  const { t } = useTranslation();
  return (
    <>
      <section className="space-y-3 rounded-xl border border-brand-100 bg-brand-50 p-4">
        <h3 className="font-bold">{t('details.privacyTitle')}</h3>
        <p>{t('details.privacyBody')}</p>
        {hasConsent ? (
          <input type="hidden" name="consent" value="yes" />
        ) : (
          <ConsentBox
            isChecked={draft.consent === 'yes'}
            error={draft.consent === 'yes' ? undefined : fieldProps('consent').error}
          />
        )}
      </section>
      {draft.consent !== 'yes' ? (
        <p className="text-sm text-stone-600">{t('details.consentFirst')}</p>
      ) : (
        <>
          <p className="text-sm text-stone-600">{t('details.doctorNote')}</p>
          {HEALTH_TOPICS.map((topic) => (
            <div key={topic} className="space-y-3">
              <ChoiceField
                label={t(`details.${topic}`)}
                hint={t(`details.${topic}Hint`)}
                options={NO_YES}
                optionLabel={(answer) => t(answer === 'yes' ? 'details.has' : 'details.none')}
                defaultValue={draft[hasField(topic)]}
                isInline
                {...fieldProps(hasField(topic))}
              />
              {draft[hasField(topic)] === 'yes' && (
                <TextAreaField
                  label={t('details.describe', { topic: t(`details.${topic}`) })}
                  dir="auto"
                  maxLength={1000}
                  defaultValue={draft[topic]}
                  {...fieldProps(topic)}
                />
              )}
            </div>
          ))}
          <TextAreaField
            label={t('details.otherNotes')}
            hint={t('details.otherNotesHint')}
            dir="auto"
            maxLength={1000}
            defaultValue={draft.other_notes}
            {...fieldProps('other_notes')}
          />
        </>
      )}
    </>
  );
}

function ConsentBox({ isChecked, error }: { isChecked: boolean; error: string | undefined }) {
  const { t } = useTranslation();
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input
          type="checkbox"
          name="consent"
          value="yes"
          defaultChecked={isChecked}
          aria-invalid={!!error}
          aria-describedby={error ? 'consent-error' : undefined}
          className="size-6 shrink-0 accent-brand-700 outline-brand-700 focus-visible:outline-2"
        />
        {t('details.consent')}
      </label>
      {error && (
        <p id="consent-error" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
