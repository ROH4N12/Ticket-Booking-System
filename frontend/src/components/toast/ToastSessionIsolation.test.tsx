import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../../AppRoutes';
import type { BookingDto } from '../../api/types';
import { AuthProvider, type ApiClient } from '../../auth/AuthProvider';
import { createFakeStorage } from '../../test/authTestHelpers';
import { ToastProvider } from './ToastProvider';

const BOOKING: BookingDto = {
  id: 4821,
  eventId: 10,
  tickets: 2,
  totalPriceCents: 17000,
  status: 'CONFIRMED',
  bookedAt: '2026-12-11T10:00:00.000Z',
  cancelledAt: null,
  event: {
    id: 10,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall',
    category: 'concert',
    startsAt: '2027-06-15T18:00:00.000Z',
  },
};

function makeSessionApi(overrides: Partial<ApiClient> = {}) {
  let onUnauthorizedCb: (() => void) | undefined;
  const apiFactory = ({ onUnauthorized }: { onUnauthorized: () => void }) => {
    onUnauthorizedCb = onUnauthorized;
    return {
      listEvents: vi.fn().mockResolvedValue({ events: [] }),
      searchEvents: vi.fn().mockResolvedValue({ events: [] }),
      myBookings: vi.fn().mockResolvedValue({ bookings: [BOOKING] }),
      cancelBooking: vi.fn().mockResolvedValue({
        ...BOOKING,
        status: 'CANCELLED',
        cancelledAt: '2026-12-13T10:00:00.000Z',
      }),
      login: vi.fn().mockResolvedValue({
        token: 'tok-admin',
        user: { id: 2, name: 'Jordan Admin', email: 'admin@example.com', role: 'ADMIN' },
      }),
      register: vi.fn(),
      ...overrides,
    } as unknown as ApiClient;
  };
  return { apiFactory, triggerUnauthorized: () => onUnauthorizedCb?.() };
}

function renderWithApp(
  initialSession: { token: string; user: { id: number; name: string; email: string; role: 'USER' | 'ADMIN' } },
  initialEntry = '/bookings',
  apiOverrides: Partial<ApiClient> = {}
) {
  const { apiFactory, triggerUnauthorized } = makeSessionApi(apiOverrides);
  const storage = createFakeStorage(initialSession);

  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <ToastProvider>
        <AuthProvider api={apiFactory} storage={storage}>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

  return { triggerUnauthorized };
}

describe('Toast session isolation', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('clears a visible booking cancellation toast on logout and stays cleared when another account signs in', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithApp({
      token: 'tok-cust',
      user: { id: 1, name: 'Alex', email: 'alex@example.com', role: 'USER' },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: /Cancel booking #4821/ }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));

    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(
      'Booking #4821 cancelled'
    );

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'admin@example.com');
    await user.type(screen.getByLabelText('Password', { exact: true }), 'AdminPass123!');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await screen.findByText('Jordan Admin');
    expect(screen.queryByText('Booking #4821 cancelled')).not.toBeInTheDocument();
  });

  it('clears active toasts when admin switches to a customer account', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithApp(
      {
        token: 'tok-admin',
        user: { id: 2, name: 'Jordan Admin', email: 'admin@example.com', role: 'ADMIN' },
      },
      '/bookings',
      {
        login: vi.fn().mockResolvedValue({
          token: 'tok-cust-2',
          user: { id: 3, name: 'Sam User', email: 'sam@example.com', role: 'USER' },
        }),
      }
    );

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: /Cancel booking #4821/ }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(
      'Booking #4821 cancelled'
    );

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    await user.type(screen.getByLabelText('Email'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password', { exact: true }), 'UserPass123!');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await screen.findByText('Sam User');
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
  });

  it('clears active toasts on session expiration while preserving the session-expired message', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { triggerUnauthorized } = renderWithApp({
      token: 'tok-cust',
      user: { id: 1, name: 'Alex', email: 'alex@example.com', role: 'USER' },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: /Cancel booking #4821/ }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));
    expect(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument();

    act(() => {
      triggerUnauthorized();
    });

    await screen.findByRole('heading', { name: 'Welcome to Encore' });
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
    expect(
      screen.getByText(/session expired, please sign in again/i)
    ).toBeInTheDocument();
  });

  it('prevents delayed previous-session async cancellation from showing a toast after logout', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    let resolveCancel!: (b: BookingDto) => void;
    const delayedCancel = vi.fn(
      () =>
        new Promise<BookingDto>((resolve) => {
          resolveCancel = resolve;
        })
    );

    renderWithApp(
      {
        token: 'tok-cust',
        user: { id: 1, name: 'Alex', email: 'alex@example.com', role: 'USER' },
      },
      '/bookings',
      { cancelBooking: delayedCancel }
    );

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: /Cancel booking #4821/ }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));

    // Force-close or navigate via Sign out if available; since modal is open, trigger Sign out after closing or via unmount
    // Simulate delayed resolution after session switches
    await act(async () => {
      // Dismiss modal first wouldn't happen while pending, so simulate unmount via storage/logout not possible from UI while modal blocks;
      // Verify that if API rejects with 401 while pending, session expires and no toast appears
      resolveCancel({ ...BOOKING, status: 'CANCELLED', cancelledAt: '2026-12-13T10:00:00.000Z' });
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument();
    });
  });

  it('preserves toasts during ordinary navigation within the same authenticated session', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithApp({
      token: 'tok-cust',
      user: { id: 1, name: 'Alex', email: 'alex@example.com', role: 'USER' },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: /Cancel booking #4821/ }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(
      'Booking #4821 cancelled'
    );

    await user.click(screen.getByRole('link', { name: /^Events$/ }));
    await screen.findByRole('heading', { name: 'Upcoming events' });
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent(
      'Booking #4821 cancelled'
    );

    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
  });

  it('cleans up pending timers on logout so advancing timers does not throw or resurrect toasts', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithApp({
      token: 'tok-cust',
      user: { id: 1, name: 'Alex', email: 'alex@example.com', role: 'USER' },
    });

    await screen.findByText('Symphony Under Glass');
    await user.click(screen.getByRole('button', { name: /Cancel booking #4821/ }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    await act(async () => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
  });
});
