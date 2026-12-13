import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../../AppRoutes';
import { ApiError } from '../../api/client';
import type { BookingDto, EventDto } from '../../api/types';
import { AuthProvider } from '../../auth/AuthProvider';
import { BookingModal } from '../../components/BookingModal';
import { AdminEventsPage } from '../../pages/AdminEventsPage';
import { AdminEventsRoute } from '../../pages/AdminEventsRoute';
import { MyBookingsPage } from '../../pages/MyBookingsPage';
import {
  adminUser,
  createFakeApi,
  createFakeStorage,
  regularUser,
} from '../../test/authTestHelpers';
import { ToastProvider } from './ToastProvider';

const fixedNow = new Date('2026-12-10T12:00:00.000Z');

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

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
      code: 'EVT101',
      name: 'Symphony Under Glass',
      venue: 'Walt Disney Concert Hall, Los Angeles',
      category: 'concert',
      startsAt: '2026-12-18T14:30:00.000Z',
    },
    ...overrides,
  };
}

describe('Toast triggers', () => {
  it('shows "Booking #4821 cancelled" toast and preserves the single hidden status element on cancel', async () => {
    const user = userEvent.setup();
    const booking = makeBooking();
    const cancelled = makeBooking({
      status: 'CANCELLED',
      cancelledAt: '2026-12-10T12:00:00.000Z',
    });
    const fakeApi = createFakeApi({
      myBookings: vi.fn().mockResolvedValue({ bookings: [booking] }),
      cancelBooking: vi.fn().mockResolvedValue(cancelled),
    });

    render(
      <ToastProvider>
        <AuthProvider
          api={fakeApi}
          storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
        >
          <MemoryRouter initialEntries={['/bookings']}>
            <MyBookingsPage now={fixedNow} />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    await screen.findByText('Symphony Under Glass');
    await user.click(
      screen.getByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(
      within(region).getByText('Booking #4821 cancelled')
    ).toBeInTheDocument();

    const statuses = screen.getAllByRole('status');
    expect(
      statuses.filter((el) =>
        el.textContent?.includes('Booking #4821 cancelled')
      )
    ).toHaveLength(1);
  });

  it('shows no toast when cancel fails or when the user keeps the booking', async () => {
    const user = userEvent.setup();
    const booking = makeBooking();
    const cancelBooking = vi
      .fn()
      .mockRejectedValueOnce(
        new ApiError(409, 'BOOKING_ALREADY_CANCELLED', 'Already cancelled')
      )
      .mockRejectedValueOnce(new ApiError(409, 'EVENT_STARTED', 'Started'))
      .mockRejectedValueOnce(
        new ApiError(404, 'BOOKING_NOT_FOUND', 'Not found')
      )
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Offline'));

    const fakeApi = createFakeApi({
      myBookings: vi.fn().mockResolvedValue({ bookings: [booking] }),
      cancelBooking,
    });

    render(
      <ToastProvider>
        <AuthProvider
          api={fakeApi}
          storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
        >
          <MemoryRouter initialEntries={['/bookings']}>
            <MyBookingsPage now={fixedNow} />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    await screen.findByText('Symphony Under Glass');

    await user.click(
      screen.getByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );
    await user.click(screen.getByRole('button', { name: 'Keep booking' }));
    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();

    for (let i = 0; i < 4; i++) {
      await user.click(
        screen.getByRole('button', {
          name: 'Cancel booking #4821 for Symphony Under Glass',
        })
      );
      await user.click(
        screen.getByRole('button', { name: 'Yes, cancel booking' })
      );
      expect(
        screen.queryByRole('region', { name: 'Notifications' })
      ).not.toBeInTheDocument();
      const closeBtn = screen.queryByRole('button', { name: 'Close' });
      if (closeBtn) {
        await user.click(closeBtn);
      } else {
        await user.click(screen.getByRole('button', { name: 'Keep booking' }));
      }
    }
  });

  it('shows "Event EVT103 deleted" on delete and no toast on EVENT_NOT_FOUND or NETWORK_ERROR', async () => {
    const user = userEvent.setup();
    const evt103 = makeEvent({ id: 3, code: 'EVT103', name: 'Pacific Open Finals' });
    const deleteEvent = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Offline'))
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new ApiError(404, 'EVENT_NOT_FOUND', 'Not found'));

    const evt101 = makeEvent({ id: 1, code: 'EVT101', name: 'Symphony Under Glass' });
    const fakeApi = createFakeApi({
      listEvents: vi
        .fn()
        .mockResolvedValueOnce({ events: [evt103, evt101] })
        .mockResolvedValueOnce({ events: [] }),
      deleteEvent,
    });

    render(
      <ToastProvider>
        <AuthProvider
          api={fakeApi}
          storage={createFakeStorage({ token: 'tok-admin', user: adminUser })}
        >
          <AdminEventsPage now={fixedNow} />
        </AuthProvider>
      </ToastProvider>
    );

    await screen.findByText('Pacific Open Finals');

    await user.click(
      screen.getByRole('button', { name: 'Delete Pacific Open Finals' })
    );
    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(
      within(region).getByText('Event EVT103 deleted')
    ).toBeInTheDocument();

    await user.click(
      within(region).getByRole('button', { name: 'Dismiss notification' })
    );

    await user.click(
      screen.getByRole('button', { name: 'Delete Symphony Under Glass' })
    );
    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();
  });

  it('shows created, updated, and added-seats toasts in AdminEventsRoute', async () => {
    const user = userEvent.setup();
    const evt101 = makeEvent({ id: 1, code: 'EVT101', name: 'Symphony Under Glass' });
    const evt103 = makeEvent({
      id: 3,
      code: 'EVT103',
      name: 'Pacific Open Finals',
      seatsAvailable: 0,
    });
    const evt201 = makeEvent({ id: 20, code: 'EVT201', name: 'New Gala' });

    const listEvents = vi.fn().mockResolvedValue({ events: [evt101, evt103] });
    const createEvent = vi.fn().mockResolvedValue(evt201);
    const updateEvent = vi.fn().mockResolvedValue({ ...evt101, name: 'Revised' });
    const addSeats = vi
      .fn()
      .mockResolvedValueOnce({ ...evt103, seatsAvailable: 50 })
      .mockResolvedValueOnce({ ...evt103, seatsAvailable: 1 });

    render(
      <ToastProvider>
        <AuthProvider
          api={createFakeApi({ listEvents, createEvent, updateEvent, addSeats })}
          storage={createFakeStorage({ token: 'tok-admin', user: adminUser })}
        >
          <AdminEventsRoute now={fixedNow} />
        </AuthProvider>
      </ToastProvider>
    );

    await screen.findByText('Symphony Under Glass');

    await user.click(screen.getByRole('button', { name: 'Add Event' }));
    await user.type(screen.getByLabelText('Event code'), 'EVT201');
    await user.selectOptions(screen.getByLabelText('Category'), 'concert');
    await user.type(screen.getByLabelText('Name'), 'New Gala');
    await user.type(screen.getByLabelText('Venue'), 'Main Hall');
    fireEvent.change(screen.getByLabelText('Date and time'), {
      target: { value: '2026-12-20T19:00' },
    });
    await user.type(screen.getByLabelText('Ticket price (₹)'), '50');
    await user.type(screen.getByLabelText('Seats available'), '10');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    let region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).getByText('Event EVT201 created')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    );
    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Revised');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));

    region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).getByText('Event EVT101 updated')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Add seats to Pacific Open Finals' })
    );
    await user.type(screen.getByLabelText('Seats to add'), '50');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    region = screen.getByRole('region', { name: 'Notifications' });
    expect(
      within(region).getByText('Added 50 seats to EVT103')
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Add seats to Pacific Open Finals' })
    );
    await user.type(screen.getByLabelText('Seats to add'), '1');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));

    region = screen.getByRole('region', { name: 'Notifications' });
    expect(
      within(region).getByText('Added 1 seat to EVT103')
    ).toBeInTheDocument();
  });

  it('shows no toast when form/add-seats dialog errors, cancels, or edits with no changes', async () => {
    const user = userEvent.setup();
    const evt101 = makeEvent({ id: 1, code: 'EVT101', name: 'Symphony Under Glass' });
    const fakeApi = createFakeApi({
      listEvents: vi.fn().mockResolvedValue({ events: [evt101] }),
      updateEvent: vi
        .fn()
        .mockRejectedValue(new ApiError(400, 'VALIDATION_ERROR', 'Invalid')),
      addSeats: vi
        .fn()
        .mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'Started')),
    });

    render(
      <ToastProvider>
        <AuthProvider
          api={fakeApi}
          storage={createFakeStorage({ token: 'tok-admin', user: adminUser })}
        >
          <AdminEventsRoute now={fixedNow} />
        </AuthProvider>
      </ToastProvider>
    );

    await screen.findByText('Symphony Under Glass');

    await user.click(screen.getByRole('button', { name: 'Add Event' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await user.click(
      screen.getByRole('button', { name: 'Edit Symphony Under Glass' })
    );
    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Changed');
    await user.click(screen.getByRole('button', { name: 'Save Event' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await user.click(
      screen.getByRole('button', { name: 'Add seats to Symphony Under Glass' })
    );
    await user.type(screen.getByLabelText('Seats to add'), '5');
    await user.click(screen.getByRole('button', { name: 'Add seats' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();
  });

  it('keeps a toast visible after navigating from /bookings to /events', async () => {
    const user = userEvent.setup();
    const booking = makeBooking();
    const cancelled = makeBooking({
      status: 'CANCELLED',
      cancelledAt: '2026-12-10T12:00:00.000Z',
    });
    const fakeApi = createFakeApi({
      myBookings: vi.fn().mockResolvedValue({ bookings: [booking] }),
      cancelBooking: vi.fn().mockResolvedValue(cancelled),
    });

    render(
      <ToastProvider>
        <AuthProvider
          api={fakeApi}
          storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
        >
          <MemoryRouter initialEntries={['/bookings']}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    await screen.findByText('Symphony Under Glass');
    await user.click(
      screen.getByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' })
    );

    await user.click(screen.getByRole('link', { name: 'Events' }));
    await screen.findByRole('heading', { level: 1, name: 'Upcoming events' });

    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(
      within(region).getByText('Booking #4821 cancelled')
    ).toBeInTheDocument();
  });

  it('shows no toast after a successful booking in BookingModal', async () => {
    const user = userEvent.setup();
    const event = makeEvent();
    const fakeApi = createFakeApi({
      bookTickets: vi.fn().mockResolvedValue(makeBooking()),
    });

    render(
      <ToastProvider>
        <AuthProvider
          api={fakeApi}
          storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
        >
          <MemoryRouter>
            <BookingModal
              event={event}
              now={fixedNow}
              onClose={vi.fn()}
              onBooked={vi.fn()}
              onStale={vi.fn()}
            />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    await screen.findByText('Booking confirmed');

    expect(
      screen.queryByRole('region', { name: 'Notifications' })
    ).not.toBeInTheDocument();
  });
});
