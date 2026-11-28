import { VISIT_TYPES, type Vitals } from 'shared';
import type { ChangeEvent } from 'react';
import type { ExtractedVisit } from '../types';
import TagInput from './TagInput';

interface VisitFormProps {
  data: ExtractedVisit;
  onChange: (data: ExtractedVisit) => void;
  submitting: boolean;
  onSubmit: () => void;
  onEditAgain: () => void;
  // Lets this form serve both the "review a new extraction" flow and
  // the "edit an already-stored visit" flow without duplicating markup.
  editAgainLabel?: string;
  submitLabel?: string;
  submittingLabel?: string;
}

const LABEL = 'mb-4 block text-sm font-medium text-slate-600';
const CONTROL =
  'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-800';

export default function VisitForm({
  data,
  onChange,
  submitting,
  onSubmit,
  onEditAgain,
  editAgainLabel = 'Re-record',
  submitLabel = 'Confirm & submit',
  submittingLabel = 'Submitting…',
}: VisitFormProps) {
  function update<K extends keyof ExtractedVisit>(field: K, val: ExtractedVisit[K]) {
    onChange({ ...data, [field]: val });
  }

  function updateVital(field: keyof Vitals, val: string) {
    onChange({
      ...data,
      vitals: { ...data.vitals, [field]: val === '' ? null : Number(val) },
    });
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <label className={LABEL}>
          Patient name
          <input
            value={data.patientName}
            onChange={(e: ChangeEvent<HTMLInputElement>) => update('patientName', e.target.value)}
            className={CONTROL}
          />
        </label>

        <label className={LABEL}>
          Visit type
          <select
            value={data.visitType}
            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
              update('visitType', e.target.value as ExtractedVisit['visitType'])
            }
            className={CONTROL}
          >
            <option value="">Select…</option>
            {VISIT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label className={LABEL}>
          Weight (kg)
          <input
            type="number"
            value={data.vitals.weightKg ?? ''}
            onChange={(e: ChangeEvent<HTMLInputElement>) => updateVital('weightKg', e.target.value)}
            className={CONTROL}
          />
        </label>

        <label className={LABEL}>
          Temperature (°C)
          <input
            type="number"
            value={data.vitals.temperatureC ?? ''}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              updateVital('temperatureC', e.target.value)
            }
            className={CONTROL}
          />
        </label>

        <label className={LABEL}>
          Next follow-up
          <input
            type="date"
            value={data.nextFollowUpDate ?? ''}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              update('nextFollowUpDate', e.target.value)
            }
            className={CONTROL}
          />
        </label>
      </div>

      <TagInput
        label="Symptoms"
        values={data.symptoms || []}
        onChange={(v) => update('symptoms', v)}
        placeholder="Add symptom, press Enter"
      />
      <TagInput
        label="Medications given"
        values={data.medicationsGiven || []}
        onChange={(v) => update('medicationsGiven', v)}
        placeholder="Add medication, press Enter"
      />

      <label className={LABEL}>
        Notes
        <textarea
          rows={3}
          value={data.notes || ''}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => update('notes', e.target.value)}
          className={`${CONTROL} resize-y`}
        />
      </label>

      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={onEditAgain}
          disabled={submitting}
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {editAgainLabel}
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting}
          className="rounded-xl bg-teal-600 px-5 py-2.5 font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {submitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </div>
  );
}
