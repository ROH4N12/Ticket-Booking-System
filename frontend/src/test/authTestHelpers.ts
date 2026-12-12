import { vi } from 'vitest';
import type { User } from '../api/types';
import type { StoredSession } from '../auth/authStorage';

export const regularUser: User = {
  id: 1,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'USER',
};

export const adminUser: User = {
  id: 2,
  name: 'Grace Hopper',
  email: 'grace@example.com',
  role: 'ADMIN',
};

export function createFakeStorage(initial: StoredSession | null = null) {
  let current = initial;
  return {
    loadSession: vi.fn(() => current),
    saveSession: vi.fn((session: StoredSession) => {
      current = session;
    }),
    clearSession: vi.fn(() => {
      current = null;
    }),
  };
}

export function createFakeApi(overrides: Record<string, unknown> = {}) {
  return {
    login: vi.fn().mockResolvedValue({ token: 'tok-1', user: regularUser }),
    register: vi.fn().mockResolvedValue(regularUser),
    listEvents: vi.fn().mockResolvedValue({ events: [] }),
    searchEvents: vi.fn().mockResolvedValue({ events: [] }),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addSeats: vi.fn(),
    bookTickets: vi.fn(),
    cancelBooking: vi.fn(),
    myBookings: vi.fn().mockResolvedValue({ bookings: [] }),
    ...overrides,
  };
}
