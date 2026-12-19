import type { ReactNode } from 'react';

interface RadioCardProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

/** One large answer, for choices that change what the page shows. */
export function RadioCard({ name, value, checked, onChange, children }: RadioCardProps) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-stone-300 bg-white px-4 py-3 outline-brand-700 has-checked:border-brand-700 has-checked:bg-brand-50 has-focus-visible:outline-2">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="size-5 shrink-0 accent-brand-700 outline-none"
      />
      {children}
    </label>
  );
}
