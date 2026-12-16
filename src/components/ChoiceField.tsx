import { useId } from 'react';

interface ChoiceFieldProps<Value extends string> {
  label: string;
  name: string;
  options: readonly Value[];
  optionLabel: (value: Value) => string;
  defaultValue?: string;
  hint?: string;
  error?: string;
  /** Short answers fit next to each other. */
  isInline?: boolean;
}

/** One answer out of a few, as large buttons instead of a list that has to be opened. */
export function ChoiceField<Value extends string>({
  label,
  name,
  options,
  optionLabel,
  defaultValue,
  hint,
  error,
  isInline = false,
}: ChoiceFieldProps<Value>) {
  const id = useId();
  const message = error ?? hint;
  return (
    <fieldset aria-describedby={message ? `${id}-message` : undefined}>
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className={isInline ? 'flex gap-2' : 'grid gap-2'}>
        {options.map((option) => (
          <label
            key={option}
            className={`flex min-h-12 flex-1 cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-2 outline-brand-700 has-checked:border-brand-700 has-checked:bg-brand-50 has-focus-visible:outline-2 ${error ? 'border-red-600' : 'border-stone-300'}`}
          >
            <input
              type="radio"
              name={name}
              value={option}
              defaultChecked={option === defaultValue}
              className="size-5 shrink-0 accent-brand-700 outline-none"
            />
            {optionLabel(option)}
          </label>
        ))}
      </div>
      {message && (
        <p
          id={`${id}-message`}
          className={`mt-1.5 text-sm ${error ? 'text-red-700' : 'text-stone-600'}`}
        >
          {message}
        </p>
      )}
    </fieldset>
  );
}
