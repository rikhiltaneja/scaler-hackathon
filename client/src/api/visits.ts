import type { VisitFields } from 'shared';
import type { ExtractedVisit, VisitLocation, VisitRecord } from '../types';
import { clearAuth, getToken } from '../utils/authStorage';

const BASE = '/api/visits';

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const token = getToken();
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handle<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    // The session is gone (expired/invalid token) — there's nothing
    // useful to show from here, so bounce straight to login.
    clearAuth();
    window.location.assign('/login');
    throw new Error('Session expired');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function extractVisit(
  transcript: string,
  language: string,
): Promise<{ transcript: string; language: string; extracted: ExtractedVisit }> {
  return fetch(`${BASE}/extract`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ transcript, language }),
  }).then((res) => handle(res));
}

export function submitVisit(payload: {
  transcript: string;
  language: string;
  location?: VisitLocation | null;
  extracted: VisitFields & { completenessTip?: string };
}): Promise<VisitRecord> {
  return fetch(BASE, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  }).then((res) => handle(res));
}

export function fetchVisits(limit?: number): Promise<VisitRecord[]> {
  const query = limit ? `?limit=${limit}` : '';
  return fetch(`${BASE}${query}`, { headers: authHeaders() }).then((res) => handle(res));
}

export function fetchVisit(id: string): Promise<VisitRecord> {
  return fetch(`${BASE}/${id}`, { headers: authHeaders() }).then((res) => handle(res));
}

export function updateVisit(id: string, extracted: VisitFields): Promise<VisitRecord> {
  return fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ extracted }),
  }).then((res) => handle(res));
}
