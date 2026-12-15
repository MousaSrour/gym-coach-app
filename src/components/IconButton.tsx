import type { ComponentProps } from 'react';
import { Icon, type IconName } from './Icon';

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  icon: IconName;
  /** Read by screen readers and shown as a tooltip. */
  label: string;
}

export function IconButton({ icon, label, className = '', ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-11 shrink-0 place-items-center rounded-lg text-stone-600 outline-brand-700 hover:bg-stone-100 focus-visible:outline-2 disabled:opacity-30 ${className}`}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}
