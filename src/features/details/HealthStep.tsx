import { useTranslation } from 'react-i18next';
import { CheckboxField } from '@/components/CheckboxField';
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
          <CheckboxField
            label={t('details.consent')}
            name="consent"
            value="yes"
            defaultChecked={draft.consent === 'yes'}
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
