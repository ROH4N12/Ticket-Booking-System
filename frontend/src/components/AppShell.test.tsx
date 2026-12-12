import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { User } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import type { StoredSession } from '../auth/authStorage';
import { AppShell } from './AppShell';

const regularUser: User = {
  id: 1,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'USER',
};

const adminUser: User = {
  id: 2,
  name: 'Grace Hopper',
  email: 'grace@example.com',
  role: 'ADMIN',
};

function createFakeStorage(initial: StoredSession | null) {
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

function createFakeApi() {
  return {
    login: vi.fn(),
    register: vi.fn(),
    listEvents: vi.fn().mockResolvedValue({ events: [] }),
    searchEvents: vi.fn().mockResolvedValue({ events: [] }),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addSeats: vi.fn(),
    bookTickets: vi.fn(),
    cancelBooking: vi.fn(),
    myBookings: vi.fn().mockResolvedValue({ bookings: [] }),
  };
}

function renderShell(
  user: User,
  initialPath = '/events',
  onCaptureUnauthorized?: (fn: () => void) => void
) {
  const storage = createFakeStorage({ token: 'tok', user });
  return {
    storage,
    ...render(
      <AuthProvider
        api={({ onUnauthorized }) => {
          onCaptureUnauthorized?.(onUnauthorized);
          return createFakeApi();
        }}
        storage={storage}
      >
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/login" element={<div>Login Route</div>} />
            <Route element={<AppShell />}>
              <Route path="/events" element={<div>Events View</div>} />
              <Route path="/bookings" element={<div>My Bookings View</div>} />
              <Route path="/admin" element={<div>Admin View</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    ),
  };
}

describe('AppShell', () => {
  it('shows the signed-in user name and User role badge for a regular user', () => {
    renderShell(regularUser);

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('User')).toBeInTheDocument();
  });

  it('shows the signed-in user name and Admin role badge for an admin', () => {
    renderShell(adminUser);

    expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
    expect(screen.getByText('Admin', { selector: 'span' })).toBeInTheDocument();
  });

  it('shows Events and My Bookings links for every signed-in user', () => {
    renderShell(regularUser);

    expect(screen.getByRole('link', { name: 'Events' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My Bookings' })).toBeInTheDocument();
  });

  it('hides the Admin link for a regular user and shows it for an admin', () => {
    const { unmount } = renderShell(regularUser);
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
    unmount();

    renderShell(adminUser);
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
  });

  it('marks the active route link with aria-current="page"', () => {
    renderShell(regularUser, '/bookings');

    expect(screen.getByRole('link', { name: 'My Bookings' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('link', { name: 'Events' })).not.toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('clicking Sign out clears the session and navigates to /login', async () => {
    const user = userEvent.setup();
    const { storage } = renderShell(regularUser);

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(storage.clearSession).toHaveBeenCalled();
    expect(screen.getByText('Login Route')).toBeInTheDocument();
  });

  it('shows a dismissible session expired banner when sessionExpired is true', async () => {
    const user = userEvent.setup();
    let triggerUnauthorized: (() => void) | undefined;
    renderShell(regularUser, '/events', (fn) => {
      triggerUnauthorized = fn;
    });

    act(() => {
      triggerUnauthorized?.();
    });

    expect(
      screen.getByText('Session expired, please sign in again')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /dismiss/i }));
    expect(
      screen.queryByText('Session expired, please sign in again')
    ).not.toBeInTheDocument();
  });

  it('uses a nav landmark and keeps navigation links keyboard focusable', async () => {
    const user = userEvent.setup();
    renderShell(regularUser);

    const nav = screen.getByRole('navigation');
    expect(nav).toBeInTheDocument();

    const eventsLink = screen.getByRole('link', { name: 'Events' });
    const bookingsLink = screen.getByRole('link', { name: 'My Bookings' });

    eventsLink.focus();
    expect(eventsLink).toHaveFocus();

    await user.tab();
    expect(bookingsLink).toHaveFocus();
  });
});
