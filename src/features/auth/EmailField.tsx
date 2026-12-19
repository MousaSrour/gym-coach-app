import { useTranslation } from 'react-i18next';
import { TextField } from '@/components/TextField';

export function EmailField(props: { name: string; error?: string; defaultValue?: string }) {
  const { t } = useTranslation();
  return (
    <TextField label={t('auth.email')} type="email" dir="ltr" autoComplete="email" {...props} />
  );
}
