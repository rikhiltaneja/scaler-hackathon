import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { login as apiLogin, register as apiRegister, fetchMe } from '../api/auth';
import { loadAuth, saveAuth, clearAuth } from '../utils/authStorage';
import type { AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  // True only while restoring/validating a stored session on first
  // load — lets the app avoid a flash-redirect to /login before that
  // check finishes.
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadAuth()?.user ?? null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loadAuth()) {
      setLoading(false);
      return;
    }
    // Confirm the stored token still works (and pick up any changes
    // to the account) rather than trusting the cached user forever.
    fetchMe()
      .then((fresh) => setUser(fresh))
      .catch(() => {
        clearAuth();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const { token, user: loggedInUser } = await apiLogin(email, password);
    saveAuth({ token, user: loggedInUser });
    setUser(loggedInUser);
  }

  async function register(name: string, email: string, password: string) {
    const { token, user: newUser } = await apiRegister(name, email, password);
    saveAuth({ token, user: newUser });
    setUser(newUser);
  }

  function logout() {
    clearAuth();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
