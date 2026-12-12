import { describe, expect, it, test } from 'vitest';
import {
  canBook,
  canCancelBooking,
  FEW_SEATS_THRESHOLD,
  getEventStatus,
} from './eventStatus';

describe('eventStatus helpers', () => {
  const now = new Date('2027-06-01T12:00:00.000Z');

  it('exports FEW_SEATS_THRESHOLD as 10', () => {
    expect(FEW_SEATS_THRESHOLD).toBe(10);
  });

  it('returns started when startsAt is before now even if seats are 0', () => {
    expect(
      getEventStatus(
        { startsAt: '2027-06-01T11:59:59.000Z', seatsAvailable: 0 },
        now
      )
    ).toBe('started');
  });

  it('returns started when startsAt is equal to now', () => {
    expect(
      getEventStatus(
        { startsAt: '2027-06-01T12:00:00.000Z', seatsAvailable: 25 },
        now
      )
    ).toBe('started');
  });

  it('returns sold_out for a future event with 0 seats', () => {
    expect(
      getEventStatus(
        { startsAt: '2027-06-01T12:00:01.000Z', seatsAvailable: 0 },
        now
      )
    ).toBe('sold_out');
  });

  it('returns few_seats when seatsAvailable is 9', () => {
    expect(
      getEventStatus(
        { startsAt: '2027-06-01T12:00:01.000Z', seatsAvailable: 9 },
        now
      )
    ).toBe('few_seats');
  });

  it('returns available when seatsAvailable is 10', () => {
    expect(
      getEventStatus(
        { startsAt: '2027-06-01T12:00:01.000Z', seatsAvailable: 10 },
        now
      )
    ).toBe('available');
  });

  it('returns available for an event starting one millisecond after now with 50 seats', () => {
    expect(
      getEventStatus(
        { startsAt: '2027-06-01T12:00:00.001Z', seatsAvailable: 50 },
        now
      )
    ).toBe('available');
  });

  test.each([
    ['available', true],
    ['few_seats', true],
    ['sold_out', false],
    ['started', false],
  ] as const)('canBook(%s) returns %s', (status, expected) => {
    expect(canBook(status)).toBe(expected);
  });

  it('canCancelBooking returns true for a CONFIRMED booking before event startsAt', () => {
    expect(
      canCancelBooking(
        {
          status: 'CONFIRMED',
          event: { startsAt: '2027-06-01T12:00:00.001Z' },
        },
        now
      )
    ).toBe(true);
  });

  it('canCancelBooking returns false for a CANCELLED booking', () => {
    expect(
      canCancelBooking(
        {
          status: 'CANCELLED',
          event: { startsAt: '2027-06-15T18:00:00.000Z' },
        },
        now
      )
    ).toBe(false);
  });

  it('canCancelBooking returns false when event startsAt equals now', () => {
    expect(
      canCancelBooking(
        {
          status: 'CONFIRMED',
          event: { startsAt: '2027-06-01T12:00:00.000Z' },
        },
        now
      )
    ).toBe(false);
  });

  it('canCancelBooking returns false when event startsAt is before now', () => {
    expect(
      canCancelBooking(
        {
          status: 'CONFIRMED',
          event: { startsAt: '2027-06-01T11:00:00.000Z' },
        },
        now
      )
    ).toBe(false);
  });
});
