import { describe, expect, it } from 'vitest';
import { getBookingRowState, ticketsLabel } from './bookingState';

describe('bookingState', () => {
  const now = new Date('2026-12-01T12:00:00.000Z');

  it('returns "cancellable" for a CONFIRMED booking whose event starts after now', () => {
    expect(
      getBookingRowState(
        {
          status: 'CONFIRMED',
          event: { startsAt: '2026-12-18T14:30:00.000Z' },
        },
        now
      )
    ).toBe('cancellable');
  });

  it('returns "event_started" at startsAt equal to now and "cancellable" 1ms later', () => {
    expect(
      getBookingRowState(
        {
          status: 'CONFIRMED',
          event: { startsAt: now.toISOString() },
        },
        now
      )
    ).toBe('event_started');

    expect(
      getBookingRowState(
        {
          status: 'CONFIRMED',
          event: { startsAt: new Date(now.getTime() + 1).toISOString() },
        },
        now
      )
    ).toBe('cancellable');
  });

  it('returns "cancelled" for a CANCELLED booking even when the event has started', () => {
    expect(
      getBookingRowState(
        {
          status: 'CANCELLED',
          event: { startsAt: '2026-11-01T10:00:00.000Z' },
        },
        now
      )
    ).toBe('cancelled');
  });

  it('ticketsLabel formats singular and plural ticket counts', () => {
    expect(ticketsLabel(1)).toBe('1 ticket');
    expect(ticketsLabel(3)).toBe('3 tickets');
  });
});
