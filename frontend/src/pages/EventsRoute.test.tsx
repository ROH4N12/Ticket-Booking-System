import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { BookingDto, EventDto } from '../api/types';
import { AuthProvider } from '../auth/AuthProvider';
import {
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../test/authTestHelpers';
import { EventsRoute } from './EventsRoute';

const fixedNow = new Date('2026-12-01T12:00:00.000Z');

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT-101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

function makeBooking(overrides: Partial<BookingDto> = {}): BookingDto {
  return {
    id: 4918,
    eventId: 1,
    tickets: 1,
    totalPriceCents: 8500,
    status: 'CONFIRMED',
    bookedAt: '2026-12-01T12:00:00.000Z',
    cancelledAt: null,
    event: {
      id: 1,
      code: 'EVT-101',
      name: 'Symphony Under Glass',
      venue: 'Walt Disney Concert Hall',
      category: 'concert',
      startsAt: '2026-12-18T14:30:00.000Z',
    },
    ...overrides,
  };
}

function renderEventsRoute(options?: {
  initialEntry?: string;
  apiOverrides?: Record<string, unknown>;
}) {
  const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
  const fakeApi = createFakeApi(options?.apiOverrides);

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <MemoryRouter initialEntries={[options?.initialEntry ?? '/events']}>
        <Routes>
          <Route path="/events" element={<EventsRoute now={fixedNow} />} />
          <Route path="/bookings" element={<div>Bookings Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );

  return { ...view, fakeApi };
}

describe('EventsRoute', () => {
  it('shows no dialog initially', async () => {
    renderEventsRoute({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
      },
    });

    await screen.findByText('Symphony Under Glass');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the booking dialog when clicking Book Tickets for an event', async () => {
    const user = userEvent.setup();
    renderEventsRoute({
      apiOverrides: {
        listEvents: vi.fn().mockResolvedValue({ events: [makeEvent()] }),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent('Symphony Under Glass');
  });

  it('reloads the listing after a successful booking and shows updated seat count', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 18 })] })
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 16 })] });

    renderEventsRoute({
      apiOverrides: {
        listEvents,
        bookTickets: vi
          .fn()
          .mockResolvedValue(makeBooking({ tickets: 2, totalPriceCents: 17000 })),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );
    await user.click(screen.getByRole('button', { name: 'Increase tickets' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    await screen.findByRole('heading', { level: 2, name: 'Booking confirmed' });
    await user.click(screen.getByRole('button', { name: 'Back to Events' }));

    expect(await screen.findByText('16 seats available')).toBeInTheDocument();
  });

  it('returns focus to the Book button on close, or to Upcoming events heading when sold out', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 5 })] })
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 0 })] });

    const { unmount } = renderEventsRoute({
      apiOverrides: { listEvents },
    });

    const bookBtn = await screen.findByRole('button', {
      name: 'Book Tickets for Symphony Under Glass',
    });
    await user.click(bookBtn);
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(bookBtn).toHaveFocus();
    unmount();

    const listEventsSoldOut = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 1 })] })
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 0 })] });

    renderEventsRoute({
      apiOverrides: {
        listEvents: listEventsSoldOut,
        bookTickets: vi.fn().mockResolvedValue(makeBooking({ tickets: 1 })),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    await user.click(
      await screen.findByRole('button', { name: 'Back to Events' })
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: 'Upcoming events' })
      ).toHaveFocus();
    });
  });

  it('reloads on INSUFFICIENT_SEATS and updates open dialog with refreshed seat count', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 10 })] })
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 3 })] });

    renderEventsRoute({
      apiOverrides: {
        listEvents,
        bookTickets: vi
          .fn()
          .mockRejectedValue(
            new ApiError(409, 'INSUFFICIENT_SEATS', 'Only 3 seats left')
          ),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );
    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '5');
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    await waitFor(() => {
      expect(listEvents).toHaveBeenCalledTimes(2);
    });
    expect(screen.getByRole('dialog')).toHaveTextContent('3 seats left');
    expect(screen.getByRole('dialog')).toHaveTextContent('Only 3 seats left');
  });

  it('keeps active filters during reload when booking succeeds', async () => {
    const user = userEvent.setup();
    const searchEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 10 })] })
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 9 })] });

    renderEventsRoute({
      initialEntry: '/events?category=concert',
      apiOverrides: {
        searchEvents,
        bookTickets: vi.fn().mockResolvedValue(makeBooking({ tickets: 1 })),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    await waitFor(() => {
      expect(searchEvents).toHaveBeenCalledTimes(2);
    });
    expect(searchEvents).toHaveBeenLastCalledWith({ category: 'concert' });
  });

  it('keeps showing the event in the dialog if reloaded list no longer contains it', async () => {
    const user = userEvent.setup();
    const listEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: [makeEvent({ seatsAvailable: 10 })] })
      .mockResolvedValueOnce({ events: [] });

    renderEventsRoute({
      apiOverrides: {
        listEvents,
        bookTickets: vi
          .fn()
          .mockRejectedValue(
            new ApiError(409, 'INSUFFICIENT_SEATS', 'Only 2 seats left')
          ),
      },
    });

    await user.click(
      await screen.findByRole('button', {
        name: 'Book Tickets for Symphony Under Glass',
      })
    );
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    await waitFor(() => {
      expect(listEvents).toHaveBeenCalledTimes(2);
    });
    expect(screen.getByRole('dialog')).toHaveTextContent('Symphony Under Glass');
  });
});
