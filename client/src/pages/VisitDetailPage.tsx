import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchVisit, updateVisit } from '../api/visits';
import VisitForm from '../components/VisitForm';
import type { ExtractedVisit, VisitRecord } from '../types';

const LABEL = 'text-sm font-medium text-slate-600';
const VALUE = 'mt-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-base text-slate-800';

// The subset of a stored visit that's actually editable — the clinical
// fields VisitForm already knows how to render, nothing else (location,
// transcript, language, completenessTip stay as they were).
function toEditable(visit: VisitRecord): ExtractedVisit {
  return {
    patientName: visit.patientName,
    visitType: visit.visitType,
    vitals: visit.vitals,
    symptoms: visit.symptoms,
    medicationsGiven: visit.medicationsGiven,
    nextFollowUpDate: visit.nextFollowUpDate,
    notes: visit.notes,
  };
}

export default function VisitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [visit, setVisit] = useState<VisitRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<ExtractedVisit | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError('');
    fetchVisit(id)
      .then((data) => active && setVisit(data))
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  function handleStartEdit() {
    if (!visit) return;
    setEditData(toEditable(visit));
    setSaveError('');
    setEditing(true);
  }

  function handleCancelEdit() {
    setEditing(false);
    setEditData(null);
    setSaveError('');
  }

  async function handleSave() {
    if (!id || !editData) return;
    setSaving(true);
    setSaveError('');
    try {
      const updated = await updateVisit(id, editData);
      setVisit(updated);
      setEditing(false);
      setEditData(null);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700 no-underline hover:bg-slate-200"
      >
        ← Back to visits
      </Link>

      {loading && <p className="text-sm text-slate-500">Loading…</p>}
      {!loading && error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {!loading && !error && visit && !editing && (
        <>
          <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-800">
              {visit.patientName || 'Unnamed patient'}
            </h2>
            <button
              type="button"
              onClick={handleStartEdit}
              className="rounded-full border border-teal-300 px-3 py-1.5 text-sm font-semibold text-teal-700 hover:bg-teal-50"
            >
              ✏️ Edit
            </button>
          </div>
          <p className="mb-4 text-sm text-slate-500">
            {visit.visitType || '—'} · {new Date(visit.createdAt).toLocaleString()}
          </p>

          {visit.completenessTip && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              💡 {visit.completenessTip}
            </p>
          )}

          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className={LABEL}>
              Weight (kg)
              <div className={VALUE}>{visit.vitals.weightKg ?? '—'}</div>
            </div>
            <div className={LABEL}>
              Temperature (°C)
              <div className={VALUE}>{visit.vitals.temperatureC ?? '—'}</div>
            </div>
            <div className={LABEL}>
              Next follow-up
              <div className={VALUE}>{visit.nextFollowUpDate ?? '—'}</div>
            </div>
            <div className={LABEL}>
              Language
              <div className={VALUE}>{visit.language ?? '—'}</div>
            </div>
            <div className={LABEL}>
              Location
              <div className={VALUE}>
                {visit.location ? (
                  <a
                    href={`https://www.google.com/maps?q=${visit.location.latitude},${visit.location.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-teal-700 hover:underline"
                  >
                    {visit.location.latitude.toFixed(5)}, {visit.location.longitude.toFixed(5)}
                  </a>
                ) : (
                  '—'
                )}
              </div>
            </div>
          </div>

          <div className={`mb-4 ${LABEL}`}>
            Symptoms
            <div className="mt-1 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              {visit.symptoms.length ? (
                visit.symptoms.map((s, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm text-teal-800"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">None recorded</span>
              )}
            </div>
          </div>

          <div className={`mb-4 ${LABEL}`}>
            Medications given
            <div className="mt-1 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              {visit.medicationsGiven.length ? (
                visit.medicationsGiven.map((m, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm text-teal-800"
                  >
                    {m}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-500">None recorded</span>
              )}
            </div>
          </div>

          <div className={`mb-4 ${LABEL}`}>
            Notes
            <div className={`${VALUE} whitespace-pre-wrap`}>{visit.notes || '—'}</div>
          </div>

          {visit.transcript && (
            <div className={LABEL}>
              Original transcript
              <div className={`${VALUE} whitespace-pre-wrap`}>{visit.transcript}</div>
            </div>
          )}
        </>
      )}

      {!loading && !error && visit && editing && editData && (
        <>
          <h2 className="mb-4 text-xl font-bold text-slate-800">Edit visit</h2>
          {saveError && (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {saveError}
            </p>
          )}
          <VisitForm
            data={editData}
            onChange={setEditData}
            submitting={saving}
            onSubmit={handleSave}
            onEditAgain={handleCancelEdit}
            editAgainLabel="Cancel"
            submitLabel="Save changes"
            submittingLabel="Saving…"
          />
        </>
      )}
    </section>
  );
}
