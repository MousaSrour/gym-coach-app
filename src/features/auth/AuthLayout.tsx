import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { ContactEmail } from '@/components/ContactEmail';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

/** As a route it shows the matching page, otherwise its children. */
export function AuthLayout({ children }: { children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-4">
      <header className="flex items-center justify-between">
        <span className="text-lg font-bold text-brand-800">{t('app.name')}</span>
        <LanguageSwitcher />
      </header>
      <main className="flex flex-1 flex-col justify-center py-8">{children ?? <Outlet />}</main>
      <footer>
        <ContactEmail />
      </footer>
    </div>
  );
}
