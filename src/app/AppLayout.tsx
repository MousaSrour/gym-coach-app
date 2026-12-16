import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, ScrollRestoration } from 'react-router';
import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { logOut, saveLocale } from '@/features/auth/api';
import { useProfile } from '@/features/auth/authContext';
import type { Language } from '@/i18n/languages';

export interface NavItem {
  to: string;
  label: `nav.${'clients' | 'coaches' | 'details' | 'exercises' | 'overview' | 'today' | 'week'}`;
  icon: IconName;
  /** Only highlighted on this exact page, not on the pages below it. */
  end?: boolean;
}

export function AppLayout({ nav = [] }: { nav?: NavItem[] }) {
  const { t } = useTranslation();
  const profile = useProfile();
  const locale = useMutation({
    mutationFn: (language: Language) => saveLocale(profile.id, language),
  });

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
          <span className="truncate text-lg font-bold text-brand-800">{t('app.name')}</span>
          {nav.length > 0 && <MainNav items={nav} />}
          <div className="ms-auto flex shrink-0 items-center gap-2">
            <LanguageSwitcher onChange={(language) => locale.mutate(language)} />
            <Button variant="secondary" onClick={logOut}>
              {t('common.logout')}
            </Button>
          </div>
        </div>
      </header>
      <main
        className={`mx-auto w-full max-w-5xl flex-1 px-4 py-6 ${nav.length > 0 ? 'pb-28 md:pb-6' : ''}`}
      >
        {profile.role === 'coach' && (
          <p className="mb-3 break-words text-stone-600">
            {t('common.coachName', { name: profile.full_name })}
          </p>
        )}
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  );
}

/** A tab bar at the bottom of phones, regular links in the header on desktop. */
function MainNav({ items }: { items: NavItem[] }) {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] md:static md:gap-1 md:border-0 md:pb-0"
    >
      {items.map(({ to, label, icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className="flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-medium text-stone-600 -outline-offset-2 outline-brand-700 focus-visible:outline-2 aria-[current=page]:text-brand-700 md:min-h-11 md:flex-row md:gap-2 md:rounded-lg md:px-3 md:text-base md:hover:bg-stone-100"
        >
          <Icon name={icon} />
          {t(label)}
        </NavLink>
      ))}
    </nav>
  );
}
