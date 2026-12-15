import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './Icon';

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="mb-2 inline-flex min-h-11 items-center gap-1 font-medium text-brand-700"
    >
      <Icon name="back" />
      {children}
    </Link>
  );
}
