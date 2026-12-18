import { Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';

// Shared shell for every page: nav bar + the page's own content via
// <Outlet />. Keeps page components focused on their own content only.
export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-6 pb-16 sm:px-6">
        <main className="flex flex-col gap-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
