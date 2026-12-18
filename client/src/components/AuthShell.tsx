import type { ReactNode } from 'react';
import HomeVisitDoodle from './doodles/HomeVisitDoodle';
import HeartbeatDoodle from './doodles/HeartbeatDoodle';

// Shared two-column shell for the login/register pages: an illustrated
// panel on larger screens, collapsing to just the form on mobile.
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden w-1/2 flex-col items-center justify-center gap-6 bg-teal-50 p-10 md:flex">
        <HomeVisitDoodle className="h-40 w-40 text-teal-600" />
        <div className="max-w-xs text-center">
          <h2 className="text-xl font-bold text-teal-900">Care that travels with you</h2>
          <p className="mt-2 text-sm text-teal-800">
            Record home visits by voice, review in seconds, and keep every patient's history
            organized — built for ASHA workers on the move.
          </p>
        </div>
        <HeartbeatDoodle className="h-10 w-48 text-teal-300" />
      </div>

      <div className="flex w-full flex-1 items-center justify-center px-4 py-10 md:w-1/2">
        {children}
      </div>
    </div>
  );
}
