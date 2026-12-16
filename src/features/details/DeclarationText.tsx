import { useTranslation } from 'react-i18next';
import { DECLARATION_POINTS } from './declaration';

export function DeclarationText() {
  const { t } = useTranslation();
  return (
    <ol className="space-y-4">
      {DECLARATION_POINTS.map((point, index) => (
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
