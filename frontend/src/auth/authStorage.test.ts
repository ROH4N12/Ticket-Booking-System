import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearSession, loadSession, saveSession } from './authStorage';

function buildTestJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj))
      .replace(/=+$/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

describe('authStorage', () => {
  const fixedNowMs = Date.parse('2027-06-01T12:00:00.000Z');
  const futureExp = Math.floor(fixedNowMs / 1000) + 3600;
  const pastExp = Math.floor(fixedNowMs / 1000) - 60;

  const sampleUser = {
    id: 1,
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'USER' as const,
  };

  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('saveSession then loadSession returns the same token and user', () => {
    const token = buildTestJwt({ sub: '1', role: 'USER', exp: futureExp });
    saveSession({ token, user: sampleUser });

    expect(loadSession(fixedNowMs)).toEqual({ token, user: sampleUser });
  });

  it('loadSession returns null when nothing is stored', () => {
    expect(loadSession(fixedNowMs)).toBeNull();
  });

  it('loadSession returns null and clears storage when stored JSON is corrupt', () => {
    sessionStorage.setItem('ticket_booking_session', '{not-json');

    expect(loadSession(fixedNowMs)).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it('loadSession returns null and clears storage when user is missing', () => {
    const token = buildTestJwt({ sub: '1', role: 'USER', exp: futureExp });
    sessionStorage.setItem('ticket_booking_session', JSON.stringify({ token }));

    expect(loadSession(fixedNowMs)).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it('loadSession returns null and clears storage when token exp is in the past', () => {
    const expiredToken = buildTestJwt({ sub: '1', role: 'USER', exp: pastExp });
    saveSession({ token: expiredToken, user: sampleUser });

    expect(loadSession(fixedNowMs)).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it('clearSession removes the stored session entry', () => {
    const token = buildTestJwt({ sub: '1', role: 'USER', exp: futureExp });
    saveSession({ token, user: sampleUser });

    clearSession();

    expect(loadSession(fixedNowMs)).toBeNull();
  });

  it('does not throw when sessionStorage throws on getItem, setItem, or removeItem', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    const token = buildTestJwt({ sub: '1', role: 'USER', exp: futureExp });

    expect(() => saveSession({ token, user: sampleUser })).not.toThrow();
    expect(() => loadSession(fixedNowMs)).not.toThrow();
    expect(loadSession(fixedNowMs)).toBeNull();
    expect(() => clearSession()).not.toThrow();
  });
});
