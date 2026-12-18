import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import VoiceNoteInput from '../components/VoiceNoteInput';
import VisitForm from '../components/VisitForm';
import VisitHistory from '../components/VisitHistory';
import Modal from '../components/Modal';
import HomeVisitDoodle from '../components/doodles/HomeVisitDoodle';
import StethoscopeDoodle from '../components/doodles/StethoscopeDoodle';
import { extractVisit, submitVisit } from '../api/visits';
import { getCurrentLocation } from '../utils/geolocation';
import { useAuth } from '../context/AuthContext';
import type { AppStatus, ExtractedVisit, Language } from '../types';

const RECENT_VISITS_LIMIT = 10;

const LANGUAGES: Language[] = [
  { code: 'en-IN', label: 'English' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
];

// Small numbered-step heading, reused across this page's panels so the
// flow reads as clear, ordered steps.
function StepHeading({ step, children }: { step: number | ReactNode; children: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-800">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700">
        {step}
      </span>
      {children}
    </h2>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const [transcript, setTranscript] = useState('');
  const [language, setLanguage] = useState(LANGUAGES[0].code);
  const [extracted, setExtracted] = useState<ExtractedVisit | null>(null);
  const [mockMode, setMockMode] = useState(false);
  const [status, setStatus] = useState<AppStatus>('idle');
  const [error, setError] = useState('');
  const [generateError, setGenerateError] = useState('');
  const [historyVersion, setHistoryVersion] = useState(0);

  async function handleFillForm() {
    if (!transcript.trim()) return;
    setStatus('extracting');
    setGenerateError('');
    try {
      const { extracted: result } = await extractVisit(transcript, language);
      setMockMode(Boolean(result.mockMode));
      setExtracted(result);
      setStatus('review');
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : String(err));
      setStatus('idle');
    }
  }

  async function handleSubmit() {
    if (!extracted) return;
    setStatus('submitting');
    setError('');
    try {
      // Only fetched here, at save time — never sent to /extract, so it
      // never reaches the LLM. Permission denied/unavailable just means
      // the visit saves without a location, not a blocked submission.
      const location = await getCurrentLocation();
      await submitVisit({ transcript, language, location, extracted });
      setTranscript('');
      setExtracted(null);
      setHistoryVersion((v) => v + 1);
      setStatus('idle');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus('review');
    }
  }

  function handleEditAgain() {
    setExtracted(null);
    setStatus('idle');
  }

  return (
    <>
      <section className="relative overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-5">
        <HomeVisitDoodle className="pointer-events-none absolute -top-4 -right-4 h-28 w-28 text-teal-100" />
        <h2 className="relative text-lg font-bold text-teal-900">
          Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''} 👋
        </h2>
        <p className="relative mt-1 text-sm text-teal-800">Ready to record today's home visits?</p>
      </section>

      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <StethoscopeDoodle className="pointer-events-none absolute top-3 right-3 h-14 w-14 text-teal-100" />
        <StepHeading step={1}>Speak the visit notes</StepHeading>
        <VoiceNoteInput
          value={transcript}
          onChange={setTranscript}
          language={language}
          onLanguageChange={setLanguage}
          languages={LANGUAGES}
          disabled={status === 'extracting' || status === 'submitting'}
        />
        <button
          type="button"
          onClick={handleFillForm}
          disabled={!transcript.trim() || status === 'extracting' || status === 'submitting'}
          className="mt-4 rounded-xl bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {status === 'extracting' ? 'Filling form…' : 'Fill form from speech'}
        </button>
        {error && (
          <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      {status === 'extracting' && (
        <Modal>
          <div
            className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-teal-100 border-t-teal-600"
            aria-hidden="true"
          />
          <p className="text-slate-700">Generating visit from your recording…</p>
        </Modal>
      )}

      {generateError && (
        <Modal onClose={() => setGenerateError('')}>
          <h3 className="mb-2 text-lg font-semibold text-slate-800">Couldn't generate the visit</h3>
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {generateError}
          </p>
          <button
            type="button"
            onClick={() => setGenerateError('')}
            className="rounded-xl bg-teal-600 px-5 py-2.5 font-semibold text-white hover:bg-teal-700"
          >
            Close
          </button>
        </Modal>
      )}

      {extracted && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <StepHeading step={2}>Review &amp; confirm</StepHeading>
          {mockMode && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              LLM extraction isn't configured yet (no <code>GEMINI_API_KEY</code>) — showing
              sample data, with your transcript in Notes. Add a key in{' '}
              <code>server/.env</code> to enable real auto-fill.
            </p>
          )}
          {extracted.completenessTip && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              💡 {extracted.completenessTip}
            </p>
          )}
          <VisitForm
            data={extracted}
            onChange={setExtracted}
            submitting={status === 'submitting'}
            onSubmit={handleSubmit}
            onEditAgain={handleEditAgain}
          />
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-2">
          <StepHeading step="📋">Last {RECENT_VISITS_LIMIT} visits</StepHeading>
          <Link
            to="/visits"
            className="shrink-0 text-sm font-semibold text-teal-700 hover:underline"
          >
            View all →
          </Link>
        </div>
        <VisitHistory refreshKey={historyVersion} limit={RECENT_VISITS_LIMIT} />
      </section>
    </>
  );
}
