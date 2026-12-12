import { ValidationError } from '../../src/errors/authErrors';
import { EventStartedError, InsufficientSeatsError } from '../../src/errors/bookingErrors';
import { EventNotFoundError } from '../../src/errors/eventErrors';
import {
  BookingRepository,
  CreateConfirmedBookingResult,
} from '../../src/repositories/bookingRepository';
import { BookingService } from '../../src/services/bookingService';
import { FakeClock } from '../helpers/fakeClock';

function createSampleBooking(overrides: Record<string, unknown> = {}) {
  return {
    id: 10,
    userId: 5,
    eventId: 3,
    tickets: 2,
    totalPriceCents: 5000,
    status: 'CONFIRMED' as const,
    bookedAt: new Date('2027-06-01T12:00:00.000Z'),
    cancelledAt: null,
    event: {
      id: 3,
      code: 'EVT100',
      name: 'Summer Rock Concert',
      venue: 'National Stadium',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
    },
    ...overrides,
  };
}

function createSpyRepository(
  result: CreateConfirmedBookingResult = {
    outcome: 'booked',
    booking: createSampleBooking(),
  }
): BookingRepository & { createConfirmedBooking: jest.Mock } {
  return {
    createConfirmedBooking: jest.fn(async () => result),
  };
}

describe('BookingService.bookTickets', () => {
  it('calls createConfirmedBooking with userId, eventId, tickets, and now from Clock', async () => {
    const fixedNow = new Date('2027-06-01T12:00:00.000Z');
    const clock = new FakeClock(fixedNow);
    const repository = createSpyRepository();
    const service = new BookingService(repository, clock);

    await service.bookTickets({ userId: 5, eventId: 3, tickets: 2 });

    expect(repository.createConfirmedBooking).toHaveBeenCalledTimes(1);
    expect(repository.createConfirmedBooking).toHaveBeenCalledWith({
      userId: 5,
      eventId: 3,
      tickets: 2,
      now: fixedNow,
    });
  });

  it('does not call repository when ticket count is invalid', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository();
    const service = new BookingService(repository, clock);

    await expect(
      service.bookTickets({ userId: 5, eventId: 3, tickets: 0 })
    ).rejects.toThrow(ValidationError);

    expect(repository.createConfirmedBooking).not.toHaveBeenCalled();
  });

  test.each([0, -1, 1.5, 'abc' as unknown as number])(
    'throws ValidationError for invalid eventId %p without calling repository',
    async (invalidEventId) => {
      const clock = new FakeClock('2027-06-01T12:00:00.000Z');
      const repository = createSpyRepository();
      const service = new BookingService(repository, clock);

      await expect(
        service.bookTickets({ userId: 5, eventId: invalidEventId, tickets: 2 })
      ).rejects.toThrow(ValidationError);

      expect(repository.createConfirmedBooking).not.toHaveBeenCalled();
    }
  );

  it('throws EventNotFoundError when outcome is event_not_found', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({ outcome: 'event_not_found' });
    const service = new BookingService(repository, clock);

    await expect(
      service.bookTickets({ userId: 5, eventId: 99, tickets: 2 })
    ).rejects.toThrow(EventNotFoundError);
  });

  it('throws EventStartedError when outcome is event_started', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({ outcome: 'event_started' });
    const service = new BookingService(repository, clock);

    await expect(
      service.bookTickets({ userId: 5, eventId: 3, tickets: 2 })
    ).rejects.toThrow(EventStartedError);
  });

  it('throws InsufficientSeatsError whose message contains seats left when outcome is insufficient_seats', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({
      outcome: 'insufficient_seats',
      seatsAvailable: 3,
    });
    const service = new BookingService(repository, clock);

    let caughtError: Error | undefined;
    try {
      await service.bookTickets({ userId: 5, eventId: 3, tickets: 5 });
    } catch (error) {
      caughtError = error as Error;
    }

    expect(caughtError).toBeInstanceOf(InsufficientSeatsError);
    expect(caughtError?.message).toContain('3');
  });

  it('throws ValidationError when outcome is total_too_large', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({ outcome: 'total_too_large' });
    const service = new BookingService(repository, clock);

    await expect(
      service.bookTickets({ userId: 5, eventId: 3, tickets: 1000 })
    ).rejects.toThrow(ValidationError);
  });

  it('returns the booking representation without userId when outcome is booked', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({
      outcome: 'booked',
      booking: createSampleBooking(),
    });
    const service = new BookingService(repository, clock);

    const result = await service.bookTickets({ userId: 5, eventId: 3, tickets: 2 });

    expect(result).toEqual({
      id: 10,
      eventId: 3,
      tickets: 2,
      totalPriceCents: 5000,
      status: 'CONFIRMED',
      bookedAt: new Date('2027-06-01T12:00:00.000Z'),
      event: {
        id: 3,
        code: 'EVT100',
        name: 'Summer Rock Concert',
        venue: 'National Stadium',
        category: 'concert',
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
      },
    });
    expect(result).not.toHaveProperty('userId');
  });
});
