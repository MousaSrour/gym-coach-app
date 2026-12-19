import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TextField } from '@/components/TextField';
import { PAYMENT_METHODS, type PaymentMethod } from './plans';
import { RadioCard } from './RadioCard';

/**
 * How paying will look. No payment company is connected, so the card fields are
 * locked: nobody should type a real card number into a form that can't use it.
 */
export function PaymentPreview() {
  const { t } = useTranslation();
  const [method, setMethod] = useState<PaymentMethod>('card');
  return (
    <div className="space-y-5">
      <div role="note" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
        <p className="font-semibold">{t('signup.previewTitle')}</p>
        <p>{t('signup.previewBody')}</p>
      </div>
      <fieldset>
        <legend className="mb-1.5 font-medium">{t('signup.methodLabel')}</legend>
        <div className="grid gap-2">
          {PAYMENT_METHODS.map((option) => (
            <RadioCard
              key={option}
              name="method"
              value={option}
              checked={option === method}
              onChange={() => setMethod(option)}
            >
              {t(`signup.methods.${option}`)}
            </RadioCard>
          ))}
        </div>
      </fieldset>
      {method === 'card' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <TextField
              label={t('signup.cardNumber')}
              dir="ltr"
              placeholder="0000 0000 0000 0000"
              disabled
            />
          </div>
          <TextField label={t('signup.expiry')} dir="ltr" placeholder="MM / YY" disabled />
          <TextField label={t('signup.cvv')} dir="ltr" placeholder="000" disabled />
        </div>
      )}
    </div>
  );
}
