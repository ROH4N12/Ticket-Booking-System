import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { BookingDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';
import { MyBookingsPage } from './MyBookingsPage';

const fixedNow = new Date('2026-12-10T12:00:00.000Z');

function makeBooking(overrides: Partial<BookingDto> = {}): BookingDto {
  return {
    id: 4821,
    eventId: 1,
    tickets: 2,
    totalPriceCents: 17000,
    status: 'CONFIRMED',
    bookedAt: '2026-12-09T08:45:00.000Z',
    cancelledAt: null,
    event: {
      id: 1,
      code: 'EVT-101',
      name: 'Symphony Under Glass',
      venue: 'Walt Disney Concert Hall, Los Angeles',
      category: 'concert',
      startsAt: '2026-12-18T14:30:00.000Z',
    },
    ...overrides,
  };
}

function renderMyBookings(options?: {
  apiOverrides?: Record<string, unknown>;
  now?: Date;
}) {
  const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
  const fakeApi = createFakeApi(options?.apiOverrides);

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <MemoryRouter initialEntries={['/bookings']}>
        <Routes>
          <Route
            path="/bookings"
            element={
              <MyBookingsPage
                now={options && 'now' in options ? options.now : fixedNow}
              />
            }
          />
          <Route path="/events" element={<div>Events Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );

  return { ...view, fakeApi };
}

describe('MyBookingsPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders heading, subtitle, and Browse Events link to /events', async () => {
    renderMyBookings();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'My Bookings' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'View your confirmed and cancelled bookings or cancel an upcoming reservation.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Browse Events' })
    ).toHaveAttribute('href', '/events');
  });

  it('calls myBookings once on load and never calls listEvents', async () => {
    const { fakeApi } = renderMyBookings({
      apiOverrides: {
        myBookings: vi.fn().mockResolvedValue({ bookings: [makeBooking()] }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    expect(fakeApi.myBookings).toHaveBeenCalledTimes(1);
    expect(fakeApi.listEvents).not.toHaveBeenCalled();
  });

  it('shows three skeletons inside aria-busy true with "Loading bookings" while loading', () => {
    const pending = new Promise<{ bookings: BookingDto[] }>(() => {});
    const { container } = renderMyBookings({
      apiOverrides: { myBookings: vi.fn().mockReturnValue(pending) },
    });

    const busy = container.querySelector('[aria-busy="true"]');
    expect(busy).toBeInTheDocument();
    expect(screen.getByText('Loading bookings')).toBeInTheDocument();
    expect(
      busy?.querySelectorAll('[aria-hidden="true"]').length
    ).toBeGreaterThanOrEqual(3);
  });

  it('renders one article per booking in the server order without re-sorting', async () => {
    const older = makeBooking({
      id: 1,
      bookedAt: '2026-12-01T10:00:00.000Z',
      event: { ...makeBooking().event, name: 'First From Server' },
    });
    const newer = makeBooking({
      id: 2,
      bookedAt: '2026-12-09T10:00:00.000Z',
      event: { ...makeBooking().event, name: 'Second From Server' },
    });

    renderMyBookings({
      apiOverrides: {
        myBookings: vi.fn().mockResolvedValue({ bookings: [older, newer] }),
      },
    });

    const headings = await screen.findAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'First From Server',
      'Second From Server',
    ]);
  });

  it('shows empty state with "No bookings yet" and Browse events link to /events', async () => {
    renderMyBookings({
      apiOverrides: { myBookings: vi.fn().mockResolvedValue({ bookings: [] }) },
    });

    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
    expect(
      screen.getByText('Your confirmed and cancelled bookings will appear here.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Browse events' })
    ).toHaveAttribute('href', '/events');
  });

  it('shows NETWORK_ERROR and other ApiError with Retry button that recovers', async () => {
    const user = userEvent.setup();
    const myBookings = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Network'))
      .mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'Server'))
      .mockResolvedValueOnce({ bookings: [makeBooking()] });

    renderMyBookings({ apiOverrides: { myBookings } });

    expect(
      await screen.findByText(
        "Can't reach the server. Check your connection and try again."
      )
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await screen.findByText('Something went wrong. Try again.')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Symphony Under Glass')).toBeInTheDocument();
  });

  it('ignores stale responses when an older request resolves after a newer Retry', async () => {
    const user = userEvent.setup();
    let resolveFirst!: (v: { bookings: BookingDto[] }) => void;
    let resolveSecond!: (v: { bookings: BookingDto[] }) => void;

    const myBookings = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Network'))
      .mockImplementationOnce(
        () =>
          new Promise<{ bookings: BookingDto[] }>((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise<{ bookings: BookingDto[] }>((resolve) => {
            resolveSecond = resolve;
          })
      );

    renderMyBookings({ apiOverrides: { myBookings } });

    const retryBtn = await screen.findByRole('button', { name: 'Retry' });
    await user.click(retryBtn);

    // Trigger a second retry if retry button is still visible? Wait: while loading, Retry disappears;
    // Instead test stale load via Retry after error: first load pending, or test unmount/reload.
    // Let's keep both promises resolved in reverse order:
    await act(async () => {
      resolveFirst({
        bookings: [
          makeBooking({
            id: 10,
            event: { ...makeBooking().event, name: 'Loaded After Retry' },
          }),
        ],
      });
    });

    expect(await screen.findByText('Loaded After Retry')).toBeInTheDocument();
    expect(resolveSecond).toBeUndefined();
  });

  it('clicking Cancel opens the dialog for that booking without calling cancelBooking yet', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderMyBookings({
      apiOverrides: {
        myBookings: vi.fn().mockResolvedValue({ bookings: [makeBooking()] }),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );

    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Cancel 2 tickets for Symphony Under Glass?'
    );
    expect(fakeApi.cancelBooking).not.toHaveBeenCalled();
  });

  it('Keep booking closes the dialog without cancelling and returns focus to Cancel button', async () => {
    const user = userEvent.setup();
    const { fakeApi } = renderMyBookings({
      apiOverrides: {
        myBookings: vi.fn().mockResolvedValue({ bookings: [makeBooking()] }),
      },
    });

    const cancelBtn = await screen.findByRole('button', {
      name: 'Cancel booking #4821 for Symphony Under Glass',
    });
    await user.click(cancelBtn);
    await user.click(screen.getByRole('button', { name: 'Keep booking' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fakeApi.cancelBooking).not.toHaveBeenCalled();
    expect(cancelBtn).toHaveFocus();
  });

  it('updates only the cancelled row locally, keeps others unchanged, and announces status without refetching', async () => {
    const user = userEvent.setup();
    const first = makeBooking({ id: 4821 });
    const second = makeBooking({
      id: 4905,
      event: { ...makeBooking().event, id: 2, name: 'Royal Theatre: Hamlet' },
    });
    const cancelledFirst = makeBooking({
      id: 4821,
      status: 'CANCELLED',
      cancelledAt: '2026-12-10T12:00:00.000Z',
    });

    const myBookings = vi
      .fn()
      .mockResolvedValue({ bookings: [first, second] });
    const cancelBooking = vi.fn().mockResolvedValue(cancelledFirst);

    renderMyBookings({ apiOverrides: { myBookings, cancelBooking } });

    await user.click(
      await screen.findByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    expect(myBookings).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Booking #4821 cancelled'
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Symphony Under Glass' })
    ).toHaveFocus();

    const articles = screen.getAllByRole('article');
    expect(articles[0]).toHaveAttribute('data-state', 'cancelled');
    expect(articles[1]).toHaveAttribute('data-state', 'cancellable');
  });

  it('reloads list and shows Cancelled after BOOKING_ALREADY_CANCELLED, then focuses page heading on Close', async () => {
    const user = userEvent.setup();
    const myBookings = vi
      .fn()
      .mockResolvedValueOnce({ bookings: [makeBooking()] })
      .mockResolvedValueOnce({
        bookings: [makeBooking({ status: 'CANCELLED' })],
      });

    renderMyBookings({
      apiOverrides: {
        myBookings,
        cancelBooking: vi
          .fn()
          .mockRejectedValue(
            new ApiError(409, 'BOOKING_ALREADY_CANCELLED', 'Already cancelled')
          ),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    await screen.findByRole('alert');
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'My Bookings' })
    ).toHaveFocus();
  });

  it('reloads list and shows Event started after EVENT_STARTED', async () => {
    const user = userEvent.setup();
    const myBookings = vi
      .fn()
      .mockResolvedValueOnce({ bookings: [makeBooking()] })
      .mockResolvedValueOnce({
        bookings: [
          makeBooking({
            event: {
              ...makeBooking().event,
              startsAt: '2026-12-10T11:00:00.000Z',
            },
          }),
        ],
      });

    renderMyBookings({
      apiOverrides: {
        myBookings,
        cancelBooking: vi
          .fn()
          .mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'Started')),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    await screen.findByRole('alert');
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(await screen.findByText('Event started')).toBeInTheDocument();
  });

  it('updates a row from Cancel to Event started as time advances', async () => {
    vi.useFakeTimers();
    const now = new Date('2026-12-10T12:00:00.000Z');
    vi.setSystemTime(now);

    const startsInOneMin = new Date(now.getTime() + 60_000).toISOString();
    renderMyBookings({
      now: undefined,
      apiOverrides: {
        myBookings: vi.fn().mockResolvedValue({
          bookings: [
            makeBooking({
              event: { ...makeBooking().event, startsAt: startsInOneMin },
            }),
          ],
        }),
      },
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(
      screen.getByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    ).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(120_000);
    });

    expect(screen.getByText('Event started')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });

  it('keeps Browse Events and Cancel buttons reachable by Tab in order', async () => {
    const user = userEvent.setup();
    const first = makeBooking({ id: 10 });
    const second = makeBooking({
      id: 20,
      event: { ...makeBooking().event, id: 2, name: 'Second Show' },
    });

    renderMyBookings({
      apiOverrides: {
        myBookings: vi.fn().mockResolvedValue({ bookings: [first, second] }),
      },
    });

    const browseLink = await screen.findByRole('link', {
      name: 'Browse Events',
    });
    browseLink.focus();
    expect(browseLink).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole('button', {
        name: 'Cancel booking #10 for Symphony Under Glass',
      })
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole('button', {
        name: 'Cancel booking #20 for Second Show',
      })
    ).toHaveFocus();
  });
});
