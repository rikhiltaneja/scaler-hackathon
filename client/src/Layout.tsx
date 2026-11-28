import { Link, Outlet } from 'react-router-dom';

// Shared shell for every page: header + the page's own content via
// <Outlet />. Keeps page components focused on their own content only.
export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-6 pb-16 sm:px-6">
        <header className="mb-6 rounded-2xl border border-teal-200 bg-teal-50 px-5 py-4">
          <Link to="/" className="inline-block no-underline">
            <h1 className="text-xl font-bold text-teal-900 sm:text-2xl">🩺 Sahayika Voice Intake</h1>
          </Link>
          <p className="mt-1 text-sm text-teal-800">
            Speak the home visit notes — the form fills itself.
          </p>
        </header>

        <main className="flex flex-col gap-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
