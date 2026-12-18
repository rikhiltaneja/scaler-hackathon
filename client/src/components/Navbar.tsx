import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/visits', label: 'All visits', end: false },
];

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-teal-200 bg-teal-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 no-underline">
          <span className="text-xl">🩺</span>
          <span className="text-lg font-bold text-teal-900">Sahayika</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-teal-600 text-white' : 'text-teal-800 hover:bg-teal-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {user && (
          <div className="hidden items-center gap-2 sm:flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-sm font-bold text-white">
              {initials(user.name)}
            </span>
            <span className="text-sm font-medium text-teal-900">{user.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-teal-300 bg-white px-3 py-1 text-sm font-semibold text-teal-700 hover:bg-teal-100"
            >
              Log out
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-teal-300 text-teal-700 sm:hidden"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-teal-200 bg-teal-50 px-4 py-3 sm:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                    isActive ? 'bg-teal-600 text-white' : 'text-teal-800 hover:bg-teal-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          {user && (
            <div className="mt-3 flex items-center justify-between border-t border-teal-200 pt-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-sm font-bold text-white">
                  {initials(user.name)}
                </span>
                <span className="text-sm font-medium text-teal-900">{user.name}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-teal-300 bg-white px-3 py-1 text-sm font-semibold text-teal-700 hover:bg-teal-100"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
