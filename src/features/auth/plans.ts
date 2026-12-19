/**
 * What a coach can subscribe to. Change the prices and client limits here; the
 * names are in the translations. The database accepts exactly these ids.
 * The limits are only shown for now, nothing enforces them.
 */
export const PLANS = [
  { id: 'start', pricePerMonth: 59, maxClients: 5 },
  { id: 'pro', pricePerMonth: 119, maxClients: 20 },
  { id: 'studio', pricePerMonth: 199, maxClients: null },
] as const;

export type Plan = (typeof PLANS)[number];
export type PlanId = Plan['id'];

/** The plan in `coach_details`: one of the above, or a free pilot by invite. */
export const planNameKey = (plan: string) =>
  `signup.planNames.${PLANS.find(({ id }) => id === plan)?.id ?? 'pilot'}` as const;

/** Only shown for now: no payment company is connected. */
export const PAYMENT_METHODS = ['card', 'bit', 'wallet', 'transfer'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
