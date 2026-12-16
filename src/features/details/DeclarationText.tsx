import { useTranslation } from 'react-i18next';
import { useToday } from '@/lib/useToday';
import { declarationPoints } from './declaration';

export function DeclarationText({ birthDate }: { birthDate: string }) {
  const { t } = useTranslation();
  const today = useToday();
  return (
    <ol className="space-y-4">
      {declarationPoints(birthDate, today).map((point, index) => (
        <li key={point}>
          <h3 className="font-bold">
            {index + 1}. {t(`details.declaration.${point}.title`)}
          </h3>
          <p className="mt-1">{t(`details.declaration.${point}.body`)}</p>
        </li>
      ))}
    </ol>
  );
}
