import { LogOut, Ticket, X } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { GlowBackground } from './GlowBackground';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  const base =
    'inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0';
  return isActive
    ? `${base} bg-brass text-ink font-semibold`
    : `${base} text-mist hover:text-ivory`;
}

export function AppShell() {
  const { user, isAdmin, logout, sessionExpired, dismissSessionExpired } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen text-ivory">
      <GlowBackground />

      <header className="mx-auto max-w-6xl px-4 pt-4">
        <nav
          aria-label="Main navigation"
          className="glass flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-3 md:rounded-full"
        >
          <div className="order-1 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brass text-ink">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-ivory">
              Encore
            </span>
          </div>

          <div className="order-3 flex w-full items-center justify-center gap-2 border-t border-white/10 pt-2 md:order-2 md:w-auto md:border-t-0 md:pt-0">
            <NavLink to="/events" className={navLinkClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </div>

          <div className="order-2 flex items-center gap-3 md:order-3">
            {user && (
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs">
                <span className="font-medium text-ivory">{user.name}</span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold text-brass">
                  {user.role === 'ADMIN' ? 'Admin' : 'User'}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-sm font-medium text-ivory hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {sessionExpired && (
          <div
            role="status"
            className="glass mb-6 flex items-center justify-between gap-4 rounded-2xl border-ember/50 px-4 py-3 text-sm text-ivory"
          >
            <span>Session expired, please sign in again</span>
            <button
              type="button"
              onClick={dismissSessionExpired}
              aria-label="Dismiss"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full p-1 text-mist hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0 sm:min-w-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <Outlet />
      </main>
    </div>
  );
}
