import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Shared shell for every page: header + the page's own content via
// <Outlet />. Keeps page components focused on their own content only.
// This header is intentionally minimal — phase 8 replaces it with a
// proper nav bar; this just makes auth usable/testable in the
// meantime.
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-6 pb-16 sm:px-6">
        <header className="mb-6 flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-5 py-4">
          <div>
            <Link to="/" className="inline-block no-underline">
              <h1 className="text-xl font-bold text-teal-900 sm:text-2xl">
                🩺 Sahayika Voice Intake
              </h1>
            </Link>
            <p className="mt-1 text-sm text-teal-800">
              Speak the home visit notes — the form fills itself.
            </p>
          </div>
          {user && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-teal-800">{user.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-teal-300 bg-white px-3 py-1 font-semibold text-teal-700 hover:bg-teal-100"
              >
                Log out
              </button>
            </div>
          )}
        </header>

        <main className="flex flex-col gap-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
