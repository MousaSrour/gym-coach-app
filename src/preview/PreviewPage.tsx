import { useState } from 'react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { SelectField } from '@/components/TextField';
import { ExerciseAnimation } from '@/features/animations/ExerciseAnimation';
import { MOTIONS } from '@/features/animations/motions';
import { ANIMATION_NAMES, findAnimation } from '@/features/animations/names';

/** A page for judging animations during development. Not part of the published app. */
export function PreviewPage() {
  const [name, setName] = useState(ANIMATION_NAMES[0] as (typeof ANIMATION_NAMES)[number]);
  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <header className="mb-4 flex items-end justify-between gap-3">
        <SelectField
          label="Exercise"
          dir="ltr"
          value={name}
          onChange={(event) => setName(findAnimation(event.target.value) ?? name)}
        >
          {ANIMATION_NAMES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </SelectField>
        <LanguageSwitcher />
      </header>
      <ExerciseAnimation key={name} motion={MOTIONS[name]} />
    </main>
  );
}
