import type { User } from '../api/types';

const SESSION_KEY = 'ticket_booking_session';

export interface StoredSession {
  token: string;
  user: User;
}

function isValidUser(value: unknown): value is User {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.name === 'string' &&
    typeof candidate.email === 'string' &&
    (candidate.role === 'USER' || candidate.role === 'ADMIN')
  );
}

function decodeJwtExpSeconds(token: string): number | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp : null;
  } catch {
    return null;
  }
}

/** Persist the authenticated session in sessionStorage without throwing. */
export function saveSession(session: StoredSession): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage unavailability or quota errors.
  }
}

/** Remove any stored session from sessionStorage without throwing. */
export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage unavailability errors.
  }
}

/** Load and validate the stored session, clearing corrupt or expired entries. */
export function loadSession(nowMs: number = Date.now()): StoredSession | null {
  let raw: string | null;
  try {
    raw = sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as { token?: unknown; user?: unknown };
    if (typeof parsed?.token !== 'string' || !isValidUser(parsed.user)) {
      clearSession();
      return null;
    }

    const exp = decodeJwtExpSeconds(parsed.token);
    if (exp !== null && exp * 1000 <= nowMs) {
      clearSession();
      return null;
    }

    return { token: parsed.token, user: parsed.user };
  } catch {
    clearSession();
    return null;
  }
}
