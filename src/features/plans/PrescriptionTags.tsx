import { useTranslation } from 'react-i18next';
import { describePrescription, type Prescription } from './prescription';

/** What to do, as a row of short labels, followed by the coach's note. */
export function PrescriptionTags({ prescription }: { prescription: Prescription }) {
  const { t } = useTranslation();
  return (
    <>
      <ul className="mt-3 flex flex-wrap gap-2">
        {describePrescription(t, prescription).map((part) => (
          <li
            key={part}
            className="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-medium text-brand-800"
          >
            {part}
          </li>
        ))}
      </ul>
      {prescription.notes && (
        <p dir="auto" className="mt-2 text-sm whitespace-pre-line text-stone-600">
          {prescription.notes}
        </p>
      )}
    </>
  );
}
