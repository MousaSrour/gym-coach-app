import { useTranslation } from 'react-i18next';
import type { Plan } from './plans';

/** Name, client limit and monthly price of a plan, in one row. */
export function PlanPrice({ plan }: { plan: Plan }) {
  const { t } = useTranslation();
  return (
    <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
      <span>
        <span className="block text-lg font-semibold">{t(`signup.planNames.${plan.id}`)}</span>{' '}
        <span className="block text-sm text-stone-600">
          {plan.maxClients ? t('signup.upTo', { max: plan.maxClients }) : t('signup.unlimited')}
        </span>
      </span>{' '}
      <span className="text-end whitespace-nowrap">
        <bdi className="text-xl font-bold">{t('signup.price', { price: plan.pricePerMonth })}</bdi>{' '}
        <span className="text-sm text-stone-600">{t('signup.perMonth')}</span>
      </span>
    </span>
  );
}
