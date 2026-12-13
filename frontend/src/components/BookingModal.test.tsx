import { act, render, screen } from '@testing-library/react';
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
import { BookingModal } from './BookingModal';

const fixedNow = new Date('2026-12-01T12:00:00.000Z');

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT-101',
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
    id: 4918,
    eventId: 1,
    tickets: 2,
    totalPriceCents: 17000,
    status: 'CONFIRMED',
    bookedAt: '2026-12-01T12:00:00.000Z',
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

function renderModal(options?: {
  event?: EventDto;
  now?: Date;
  onClose?: () => void;
  onBooked?: (booking: BookingDto) => void;
  onStale?: () => void;
  apiOverrides?: Record<string, unknown>;
}) {
  const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
  const fakeApi = createFakeApi(options?.apiOverrides);
  const onClose = options?.onClose ?? vi.fn();
  const onBooked = options?.onBooked ?? vi.fn();
  const onStale = options?.onStale ?? vi.fn();

  const view = render(
    <AuthProvider api={fakeApi} storage={storage}>
      <MemoryRouter initialEntries={['/events']}>
        <Routes>
          <Route
            path="/events"
            element={
              <BookingModal
                event={options?.event ?? makeEvent()}
                now={options?.now ?? fixedNow}
                onClose={onClose}
                onBooked={onBooked}
                onStale={onStale}
              />
            }
          />
          <Route path="/bookings" element={<div>Bookings Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );

  return { ...view, fakeApi, onClose, onBooked, onStale };
}

describe('BookingModal', () => {
  it('renders a modal dialog labelled by a level-2 heading with the event name', () => {
    renderModal();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Symphony Under Glass',
    });
    expect(dialog).toHaveAttribute('aria-labelledby', heading.id);
  });

  it('shows code, category badge, venue, local date/time, price per ticket, and seats left', () => {
    renderModal();

    expect(screen.getByText('EVT-101')).toBeInTheDocument();
    expect(screen.getByText('Concert')).toBeInTheDocument();
    expect(
      screen.getByText(/Walt Disney Concert Hall, Los Angeles/)
    ).toBeInTheDocument();
    expect(screen.getByText(/18 Dec 2026, 8:00 PM/)).toBeInTheDocument();
    expect(screen.getAllByText('$85.00').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('per ticket')).toBeInTheDocument();
    expect(screen.getAllByText('18 seats left').length).toBeGreaterThanOrEqual(1);
  });

  it('renders Number of tickets starting at 1 with Decrease and Increase buttons', () => {
    renderModal();

    expect(screen.getByLabelText('Number of tickets')).toHaveValue('1');
    expect(
      screen.getByRole('button', { name: 'Decrease tickets' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Increase tickets' })
    ).toBeInTheDocument();
  });

  it('shows "1 × $85.00" and "Total $85.00" initially', () => {
    renderModal();

    expect(screen.getByText('1 × $85.00')).toBeInTheDocument();
    const totalRow = screen.getByText('Total').closest('div');
    expect(totalRow).toHaveTextContent('$85.00');
  });

  it('moves focus to the ticket field on open', () => {
    renderModal();
    expect(screen.getByLabelText('Number of tickets')).toHaveFocus();
  });

  it('traps focus with Tab and Shift+Tab inside the dialog', async () => {
    const user = userEvent.setup();
    renderModal();

    const closeBtn = screen.getByRole('button', { name: 'Close' });
    const confirmBtn = screen.getByRole('button', { name: 'Confirm Booking' });

    confirmBtn.focus();
    expect(confirmBtn).toHaveFocus();
    await user.tab();
    expect(closeBtn).toHaveFocus();

    await user.tab({ shift: true });
    expect(confirmBtn).toHaveFocus();
  });

  it('calls onClose on Escape and overlay click, but not when clicking inside dialog', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderModal({ onClose });

    const dialog = screen.getByRole('dialog');
    await user.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(dialog.parentElement!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('calls onClose when clicking Close or Cancel', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderModal({ onClose });

    await user.click(screen.getByRole('button', { name: 'Close' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('locks page scrolling while open and restores it on unmount', () => {
    document.body.style.overflow = 'auto';
    const { unmount } = renderModal();

    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('clicking Increase updates count to 2 and total to $170.00', async () => {
    const user = userEvent.setup();
    renderModal();

    await user.click(screen.getByRole('button', { name: 'Increase tickets' }));

    expect(screen.getByLabelText('Number of tickets')).toHaveValue('2');
    expect(screen.getByText('2 × $85.00')).toBeInTheDocument();
    expect(screen.getByText('Total').closest('div')).toHaveTextContent('$170.00');
  });

  it('disables Decrease at 1 and Increase at seatsAvailable', () => {
    const { rerender } = renderModal({ event: makeEvent({ seatsAvailable: 1 }) });

    expect(screen.getByRole('button', { name: 'Decrease tickets' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Increase tickets' })).toBeDisabled();

    rerender(
      <AuthProvider
        api={createFakeApi()}
        storage={createFakeStorage({ token: 'tok-1', user: regularUser })}
      >
        <MemoryRouter>
          <BookingModal
            event={makeEvent({ seatsAvailable: 5 })}
            now={fixedNow}
            onClose={vi.fn()}
            onBooked={vi.fn()}
            onStale={vi.fn()}
          />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByRole('button', { name: 'Increase tickets' })).toBeEnabled();
  });

  it('typing 3 updates the total', async () => {
    const user = userEvent.setup();
    renderModal();

    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '3');

    expect(screen.getByText('3 × $85.00')).toBeInTheDocument();
    expect(screen.getByText('Total').closest('div')).toHaveTextContent('$255.00');
  });

  it('typing 0 shows error, sets aria-invalid and aria-describedby, shows "—", and disables Confirm', async () => {
    const user = userEvent.setup();
    renderModal();

    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '0');

    expect(
      screen.getByText('Enter a whole number of at least 1')
    ).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const describedById = input.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    expect(document.getElementById(describedById!)).toHaveTextContent(
      'Enter a whole number of at least 1'
    );
    expect(screen.getByText('Total').closest('div')).toHaveTextContent('—');
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeDisabled();
  });

  it('typing 22 with 18 seats shows "Only 18 seats left" and disables Confirm', async () => {
    const user = userEvent.setup();
    renderModal();

    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '22');

    expect(screen.getByText('Only 18 seats left')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeDisabled();
  });

  it('correcting an invalid value clears the message and enables Confirm', async () => {
    const user = userEvent.setup();
    renderModal();

    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '0');
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeDisabled();

    await user.clear(input);
    await user.type(input, '2');
    expect(
      screen.queryByText('Enter a whole number of at least 1')
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeEnabled();
  });

  it('shows "Total $0.00" for a free event and allows booking', async () => {
    const user = userEvent.setup();
    const bookTickets = vi
      .fn()
      .mockResolvedValue(makeBooking({ totalPriceCents: 0, tickets: 1 }));
    renderModal({
      event: makeEvent({ priceCents: 0 }),
      apiOverrides: { bookTickets },
    });

    expect(screen.getByText('Total').closest('div')).toHaveTextContent('$0.00');
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    expect(bookTickets).toHaveBeenCalledWith(1, 1);
  });

  it('Confirm Booking calls bookTickets(event.id, 2) once with a number', async () => {
    const user = userEvent.setup();
    const bookTickets = vi.fn().mockResolvedValue(makeBooking());
    renderModal({ apiOverrides: { bookTickets } });

    await user.click(screen.getByRole('button', { name: 'Increase tickets' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    expect(bookTickets).toHaveBeenCalledTimes(1);
    expect(bookTickets).toHaveBeenCalledWith(1, 2);
  });

  it('pressing Enter in the ticket field submits once', async () => {
    const user = userEvent.setup();
    const bookTickets = vi.fn().mockResolvedValue(makeBooking({ tickets: 1 }));
    renderModal({ apiOverrides: { bookTickets } });

    const input = screen.getByLabelText('Number of tickets');
    input.focus();
    await user.keyboard('{Enter}');

    expect(bookTickets).toHaveBeenCalledTimes(1);
    expect(bookTickets).toHaveBeenCalledWith(1, 1);
  });

  it('disables controls and ignores Escape/overlay clicks while booking is pending', async () => {
    const user = userEvent.setup();
    let resolveBook!: (b: BookingDto) => void;
    const bookTickets = vi.fn(
      () =>
        new Promise<BookingDto>((resolve) => {
          resolveBook = resolve;
        })
    );
    const onClose = vi.fn();
    renderModal({ onClose, apiOverrides: { bookTickets } });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    const bookingBtn = screen.getByRole('button', { name: 'Booking…' });
    expect(bookingBtn).toBeDisabled();
    expect(screen.getByLabelText('Number of tickets')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Decrease tickets' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Increase tickets' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Close' })).toBeDisabled();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('dialog').parentElement!);
    await user.click(bookingBtn);

    expect(onClose).not.toHaveBeenCalled();
    expect(bookTickets).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveBook(makeBooking({ tickets: 1, totalPriceCents: 8500 }));
    });
  });

  it('shows Booking confirmed view, summary line, booking id, status announcement, and focuses heading', async () => {
    const user = userEvent.setup();
    const bookTickets = vi.fn().mockResolvedValue(makeBooking());
    renderModal({ apiOverrides: { bookTickets } });

    await user.click(screen.getByRole('button', { name: 'Increase tickets' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    const successHeading = await screen.findByRole('heading', {
      level: 2,
      name: 'Booking confirmed',
    });
    expect(successHeading).toHaveFocus();
    expect(
      screen.getByText('Symphony Under Glass · 2 tickets · Total $170.00')
    ).toBeInTheDocument();
    expect(screen.getByText('Booking #4918')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('calls onBooked once with the booking response on success', async () => {
    const user = userEvent.setup();
    const booking = makeBooking({ tickets: 1, totalPriceCents: 8500 });
    const onBooked = vi.fn();
    renderModal({
      onBooked,
      apiOverrides: { bookTickets: vi.fn().mockResolvedValue(booking) },
    });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    await screen.findByRole('heading', { level: 2, name: 'Booking confirmed' });

    expect(onBooked).toHaveBeenCalledTimes(1);
    expect(onBooked).toHaveBeenCalledWith(booking);
  });

  it('Back to Events calls onClose, and My Bookings navigates to /bookings and calls onClose', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { unmount } = renderModal({
      onClose,
      apiOverrides: { bookTickets: vi.fn().mockResolvedValue(makeBooking()) },
    });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    await user.click(
      await screen.findByRole('button', { name: 'Back to Events' })
    );
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();

    const onClose2 = vi.fn();
    renderModal({
      onClose: onClose2,
      apiOverrides: { bookTickets: vi.fn().mockResolvedValue(makeBooking()) },
    });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    await user.click(await screen.findByRole('button', { name: 'My Bookings' }));
    expect(onClose2).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Bookings Page')).toBeInTheDocument();
  });

  it('uses singular "1 ticket" in confirmation summary when 1 ticket is booked', async () => {
    const user = userEvent.setup();
    renderModal({
      apiOverrides: {
        bookTickets: vi
          .fn()
          .mockResolvedValue(makeBooking({ tickets: 1, totalPriceCents: 8500 })),
      },
    });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    expect(
      await screen.findByText('Symphony Under Glass · 1 ticket · Total $85.00')
    ).toBeInTheDocument();
  });

  it('on INSUFFICIENT_SEATS shows server alert, keeps count, calls onStale, and disables Confirm until count changes', async () => {
    const user = userEvent.setup();
    const onStale = vi.fn();
    const onClose = vi.fn();
    renderModal({
      onStale,
      onClose,
      apiOverrides: {
        bookTickets: vi
          .fn()
          .mockRejectedValue(
            new ApiError(409, 'INSUFFICIENT_SEATS', 'Only 1 seat remaining')
          ),
      },
    });

    await user.click(screen.getByRole('button', { name: 'Increase tickets' }));
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Only 1 seat remaining'
    );
    expect(onStale).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Number of tickets')).toHaveValue('2');
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Decrease tickets' }));
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeEnabled();
  });

  it('on EVENT_STARTED switches to started view and calls onStale', async () => {
    const user = userEvent.setup();
    const onStale = vi.fn();
    renderModal({
      onStale,
      apiOverrides: {
        bookTickets: vi
          .fn()
          .mockRejectedValue(new ApiError(409, 'EVENT_STARTED', 'Started')),
      },
    });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    expect(
      await screen.findByText('This event has already started')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Confirm Booking' })
    ).not.toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
  });

  it('on EVENT_NOT_FOUND shows unavailable message with only Close and calls onStale', async () => {
    const user = userEvent.setup();
    const onStale = vi.fn();
    renderModal({
      onStale,
      apiOverrides: {
        bookTickets: vi
          .fn()
          .mockRejectedValue(new ApiError(404, 'EVENT_NOT_FOUND', 'Not found')),
      },
    });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));

    expect(
      await screen.findByText('This event is no longer available.')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Confirm Booking' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(onStale).toHaveBeenCalledTimes(1);
  });

  it('shows NETWORK_ERROR, VALIDATION_ERROR, and unknown error messages while leaving Confirm enabled', async () => {
    const user = userEvent.setup();
    const bookTickets = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Network'))
      .mockRejectedValueOnce(new ApiError(400, 'VALIDATION_ERROR', 'Bad tickets'))
      .mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'Boom'));

    renderModal({ apiOverrides: { bookTickets } });

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Can't reach the server. Check your connection and try again."
    );
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Bad tickets');
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Try again.'
    );
  });

  it('opens in started view when event has started, and sold-out view when 0 seats remain', () => {
    const { unmount } = renderModal({
      event: makeEvent({ startsAt: '2026-12-01T11:00:00.000Z' }),
    });
    expect(
      screen.getByText('This event has already started')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Confirm Booking' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    unmount();

    renderModal({ event: makeEvent({ seatsAvailable: 0 }) });
    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Confirm Booking' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('switches to started view when rerendered with a later now past startsAt', () => {
    const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
    const fakeApi = createFakeApi();
    const event = makeEvent({ startsAt: '2026-12-18T14:30:00.000Z' });

    const { rerender } = render(
      <AuthProvider api={fakeApi} storage={storage}>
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
    );

    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeEnabled();

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter>
          <BookingModal
            event={event}
            now={new Date('2026-12-18T15:00:00.000Z')}
            onClose={vi.fn()}
            onBooked={vi.fn()}
            onStale={vi.fn()}
          />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(
      screen.getByText('This event has already started')
    ).toBeInTheDocument();
  });

  it('updates validation when event seatsAvailable shrinks, and switches to sold-out at 0', async () => {
    const user = userEvent.setup();
    const storage = createFakeStorage({ token: 'tok-1', user: regularUser });
    const fakeApi = createFakeApi();

    const { rerender } = render(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter>
          <BookingModal
            event={makeEvent({ seatsAvailable: 10 })}
            now={fixedNow}
            onClose={vi.fn()}
            onBooked={vi.fn()}
            onStale={vi.fn()}
          />
        </MemoryRouter>
      </AuthProvider>
    );

    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '6');

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter>
          <BookingModal
            event={makeEvent({ seatsAvailable: 4 })}
            now={fixedNow}
            onClose={vi.fn()}
            onBooked={vi.fn()}
            onStale={vi.fn()}
          />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByLabelText('Number of tickets')).toHaveValue('6');
    expect(screen.getByText('Only 4 seats left')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm Booking' })).toBeDisabled();

    rerender(
      <AuthProvider api={fakeApi} storage={storage}>
        <MemoryRouter>
          <BookingModal
            event={makeEvent({ seatsAvailable: 0 })}
            now={fixedNow}
            onClose={vi.fn()}
            onBooked={vi.fn()}
            onStale={vi.fn()}
          />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });

  it('ignores async resolution after unmount without act warnings', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let resolveBook!: (b: BookingDto) => void;
    const bookTickets = vi.fn(
      () =>
        new Promise<BookingDto>((resolve) => {
          resolveBook = resolve;
        })
    );

    const { unmount } = renderModal({ apiOverrides: { bookTickets } });
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    unmount();

    await act(async () => {
      resolveBook(makeBooking());
    });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
