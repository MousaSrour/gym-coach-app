import { useTranslation } from 'react-i18next';
import { CheckboxField } from '@/components/CheckboxField';
import { DeclarationText } from './DeclarationText';
import type { StepProps } from './step';

/** The last step: the client takes responsibility for the answers being true. */
export function DeclarationStep({ draft, fieldProps }: StepProps) {
  const { t } = useTranslation();
  const isAccepted = draft.declaration === 'yes';
  const { name, error } = fieldProps('declaration');
  return (
    <>
      <p className="text-stone-600">{t('details.declarationIntro')}</p>
      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <DeclarationText birthDate={draft.birth_date ?? ''} />
      </section>
      <div className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-2">
        <CheckboxField
          label={t('details.declarationAccept')}
          name={name}
          value="yes"
          defaultChecked={isAccepted}
          error={isAccepted ? undefined : error}
        />
      </div>
    </>
  );
}
