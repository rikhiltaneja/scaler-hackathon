import VisitHistory from '../components/VisitHistory';

export default function AllVisitsPage() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">All visits</h2>
      <VisitHistory refreshKey={0} />
    </section>
  );
}
