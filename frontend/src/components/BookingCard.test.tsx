import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { BookingDto } from '../api/types';
import { BookingCard } from './BookingCard';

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

describe('BookingCard', () => {
  it('renders an article with a level-2 heading containing the event name', () => {
    render(<BookingCard booking={makeBooking()} now={fixedNow} onCancel={vi.fn()} />);

    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Symphony Under Glass' })
    ).toBeInTheDocument();
  });

  it('shows code, category badge, Booking #4821, venue, event time, booked time, tickets label, and total price', () => {
    render(<BookingCard booking={makeBooking()} now={fixedNow} onCancel={vi.fn()} />);

    expect(screen.getByText('EVT-101')).toBeInTheDocument();
    expect(screen.getByText('Concert')).toBeInTheDocument();
    expect(screen.getByText(/Booking #4821/)).toBeInTheDocument();
    expect(
      screen.getByText(/Walt Disney Concert Hall, Los Angeles/)
    ).toBeInTheDocument();
    expect(screen.getByText(/18 Dec 2026, 8:00 PM/)).toBeInTheDocument();
    expect(screen.getByText(/Booked 09 Dec 2026, 2:15 PM/)).toBeInTheDocument();
    expect(screen.getByText('2 tickets')).toBeInTheDocument();
    expect(screen.getByText('Total price')).toBeInTheDocument();
    expect(screen.getByText('$170.00')).toBeInTheDocument();
  });

  it('shows Confirmed and a Cancel button for a cancellable booking', () => {
    render(<BookingCard booking={makeBooking()} now={fixedNow} onCancel={vi.fn()} />);

    expect(screen.getByText('Confirmed')).toBeInTheDocument();
    const button = screen.getByRole('button', {
      name: 'Cancel booking #4821 for Symphony Under Glass',
    });
    expect(button).toHaveTextContent('Cancel');
    expect(button).toBeEnabled();
  });

  it('calls onCancel once with the booking when clicking Cancel', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const booking = makeBooking();

    render(<BookingCard booking={booking} now={fixedNow} onCancel={onCancel} />);

    await user.click(
      screen.getByRole('button', {
        name: 'Cancel booking #4821 for Symphony Under Glass',
      })
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledWith(booking);
  });

  it('shows Confirmed and Event started chip with no Cancel button when event has started', () => {
    const booking = makeBooking({
      event: {
        ...makeBooking().event,
        startsAt: '2026-12-10T11:00:00.000Z',
      },
    });

    render(<BookingCard booking={booking} now={fixedNow} onCancel={vi.fn()} />);

    expect(screen.getByText('Confirmed')).toBeInTheDocument();
    expect(screen.getByText('Event started')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });

  it('shows Cancelled, keeps total price, hides Cancel button, and never mentions refund', () => {
    const booking = makeBooking({ status: 'CANCELLED' });

    render(<BookingCard booking={booking} now={fixedNow} onCancel={vi.fn()} />);

    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.getByText('$170.00')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
    expect(screen.getByRole('article').textContent).not.toMatch(/refund/i);
  });

  it('shows Cancelled rather than Event started for a cancelled booking on a started event', () => {
    const booking = makeBooking({
      status: 'CANCELLED',
      event: {
        ...makeBooking().event,
        startsAt: '2026-12-01T10:00:00.000Z',
      },
    });

    render(<BookingCard booking={booking} now={fixedNow} onCancel={vi.fn()} />);

    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByText('Event started')).not.toBeInTheDocument();
  });

  it('hides status icons from assistive technology while keeping status text visible', () => {
    render(<BookingCard booking={makeBooking()} now={fixedNow} onCancel={vi.fn()} />);

    const statusText = screen.getByText('Confirmed');
    expect(statusText).toBeVisible();
    const badge = statusText.closest('span, div');
    const icon = badge?.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('sets data-state on the article for cancellable, event_started, and cancelled', () => {
    const { rerender } = render(
      <BookingCard booking={makeBooking()} now={fixedNow} onCancel={vi.fn()} />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-state', 'cancellable');

    rerender(
      <BookingCard
        booking={makeBooking({
          event: { ...makeBooking().event, startsAt: '2026-12-01T10:00:00.000Z' },
        })}
        now={fixedNow}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-state', 'event_started');

    rerender(
      <BookingCard
        booking={makeBooking({ status: 'CANCELLED' })}
        now={fixedNow}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByRole('article')).toHaveAttribute('data-state', 'cancelled');
  });

  it('renders a decorative aria-hidden art area with data-category', () => {
    const { container } = render(
      <BookingCard
        booking={makeBooking({
          event: { ...makeBooking().event, category: 'theatre' },
        })}
        now={fixedNow}
        onCancel={vi.fn()}
      />
    );

    const art = container.querySelector('[data-category="theatre"]');
    expect(art).toBeInTheDocument();
    expect(art).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders singular "1 ticket" when tickets is 1', () => {
    render(
      <BookingCard
        booking={makeBooking({ tickets: 1 })}
        now={fixedNow}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByText('1 ticket')).toBeInTheDocument();
  });
});
