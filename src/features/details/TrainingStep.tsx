import { useTranslation } from 'react-i18next';
import { ChoiceField } from '@/components/ChoiceField';
import { SelectField, TextAreaField } from '@/components/TextField';
import { EXPERIENCES, GOALS, PLACES } from './questions';
import type { StepProps } from './step';

export function TrainingStep({ draft, fieldProps }: StepProps) {
  const { t } = useTranslation();
  return (
    <>
      <ChoiceField
        label={t('details.goal')}
        options={GOALS}
        optionLabel={(goal) => t(`details.goals.${goal}`)}
        defaultValue={draft.goal}
        {...fieldProps('goal')}
      />
      <ChoiceField
        label={t('details.experience')}
        options={EXPERIENCES}
        optionLabel={(experience) => t(`details.experiences.${experience}`)}
        defaultValue={draft.experience}
        {...fieldProps('experience')}
      />
      <SelectField
        label={t('details.daysPerWeek')}
        defaultValue={draft.days_per_week ?? ''}
        {...fieldProps('days_per_week')}
      >
        <option value="" disabled hidden>
          {t('errors.chooseOne')}
        </option>
        {[1, 2, 3, 4, 5, 6, 7].map((count) => (
          <option key={count} value={count}>
            {t('details.days', { count })}
          </option>
        ))}
      </SelectField>
      <ChoiceField
        label={t('details.place')}
        options={PLACES}
        optionLabel={(place) => t(`details.places.${place}`)}
        defaultValue={draft.place}
        {...fieldProps('place')}
      />
      {(draft.place === 'home' || draft.place === 'both') && (
        <TextAreaField
          label={t('details.homeEquipment')}
          hint={t('details.homeEquipmentHint')}
          dir="auto"
          maxLength={500}
          defaultValue={draft.home_equipment}
          {...fieldProps('home_equipment')}
        />
      )}
    </>
  );
}
