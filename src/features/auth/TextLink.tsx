import type { LinkProps } from 'react-router';
import { Link } from 'react-router';

export function TextLink(props: LinkProps) {
  return (
    <Link
      className="mt-3 flex min-h-12 items-center justify-center font-medium text-brand-700 underline"
      {...props}
    />
  );
}
