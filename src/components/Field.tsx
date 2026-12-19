import { useId, type ReactNode } from 'react';

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

interface ControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  className: string;
}

interface Props extends FieldProps {
  /** Renders the input with the attributes that tie it to its label and message. */
  children: (control: ControlProps) => ReactNode;
}

/** Label, hint and error around any kind of input. */
export function Field({ label, hint, error, children }: Props) {
  const id = useId();
  const message = error ?? hint;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-describedby': message ? `${id}-message` : undefined,
        className:
          'min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base outline-brand-700 focus-visible:outline-2 disabled:bg-stone-100 aria-invalid:border-red-600',
      })}
      {message && (
        <p id={`${id}-message`} className={`text-sm ${error ? 'text-red-700' : 'text-stone-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
