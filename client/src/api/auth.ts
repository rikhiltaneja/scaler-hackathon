import type { AuthUser } from '../types';
import { getToken } from '../utils/authStorage';

const BASE = '/api/auth';

interface AuthResponse {
  token: string;
  user: AuthUser;
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function register(name: string, email: string, password: string): Promise<AuthResponse> {
  return fetch(`${BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  }).then((res) => handle(res));
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }).then((res) => handle(res));
}

export function fetchMe(): Promise<AuthUser> {
  return fetch(`${BASE}/me`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  }).then((res) => handle(res));
}
