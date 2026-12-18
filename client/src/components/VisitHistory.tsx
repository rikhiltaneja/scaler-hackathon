import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchVisits } from '../api/visits';
import ClipboardDoodle from './doodles/ClipboardDoodle';
import type { VisitRecord } from '../types';

interface VisitHistoryProps {
  refreshKey: number;
  // Omit for the full list (the "all visits" page); pass a number
  // (e.g. 10) for a capped preview (the home page).
  limit?: number;
}

export default function VisitHistory({ refreshKey, limit }: VisitHistoryProps) {
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchVisits(limit)
      .then((data) => active && setVisits(data))
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [refreshKey, limit]);

  if (loading) return <p className="text-sm text-slate-500">Loading…</p>;
  if (error)
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
    );
  if (!visits.length) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <ClipboardDoodle className="h-16 w-16 text-slate-300" />
        <p className="text-sm text-slate-500">No visits recorded yet.</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {visits.map((v) => (
        <li key={v.id} className="overflow-hidden rounded-xl border border-slate-200">
          <Link
            to={`/visits/${v.id}`}
            className="block p-4 text-inherit no-underline hover:bg-teal-50"
          >
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
              <strong className="text-slate-800">{v.patientName || 'Unnamed patient'}</strong>
              <span className="text-sm text-slate-500">
                {v.visitType || '—'} · {new Date(v.createdAt).toLocaleString()}
              </span>
            </div>
            {v.notes && <p className="text-sm text-slate-500">{v.notes}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
