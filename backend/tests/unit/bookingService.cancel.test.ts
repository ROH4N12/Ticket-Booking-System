import { ValidationError } from '../../src/errors/authErrors';
import {
  BookingAlreadyCancelledError,
  BookingNotFoundError,
  EventStartedError,
} from '../../src/errors/bookingErrors';
import { BookingRepository } from '../../src/repositories/bookingRepository';
import { BookingService } from '../../src/services/bookingService';
import { FakeClock } from '../helpers/fakeClock';

function createCancelledBooking(overrides: Record<string, unknown> = {}) {
  return {
    id: 10,
    userId: 5,
    eventId: 3,
    tickets: 2,
    totalPriceCents: 5000,
    status: 'CANCELLED' as const,
    bookedAt: new Date('2027-06-01T10:00:00.000Z'),
    cancelledAt: new Date('2027-06-01T12:00:00.000Z'),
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
  cancelResult: unknown = {
    outcome: 'cancelled',
    booking: createCancelledBooking(),
  }
): BookingRepository & { cancelConfirmedBooking: jest.Mock } {
  return {
    createConfirmedBooking: jest.fn(),
    cancelConfirmedBooking: jest.fn(async () => cancelResult),
  } as unknown as BookingRepository & { cancelConfirmedBooking: jest.Mock };
}

describe('BookingService.cancelBooking', () => {
  it('calls cancelConfirmedBooking with userId, bookingId, and now from Clock', async () => {
    const fixedNow = new Date('2027-06-01T12:00:00.000Z');
    const clock = new FakeClock(fixedNow);
    const repository = createSpyRepository();
    const service = new BookingService(repository, clock);

    await service.cancelBooking({ userId: 5, bookingId: 10 });

    expect(repository.cancelConfirmedBooking).toHaveBeenCalledTimes(1);
    expect(repository.cancelConfirmedBooking).toHaveBeenCalledWith({
      userId: 5,
      bookingId: 10,
      now: fixedNow,
    });
  });

  test.each([0, -1, 1.5, 'abc', '', null])(
    'throws ValidationError for invalid bookingId %p without calling repository',
    async (invalidBookingId) => {
      const clock = new FakeClock('2027-06-01T12:00:00.000Z');
      const repository = createSpyRepository();
      const service = new BookingService(repository, clock);

      await expect(
        service.cancelBooking({ userId: 5, bookingId: invalidBookingId })
      ).rejects.toThrow(ValidationError);

      expect(repository.cancelConfirmedBooking).not.toHaveBeenCalled();
    }
  );

  it('accepts numeric string bookingId "7" and passes number 7 to repository', async () => {
    const fixedNow = new Date('2027-06-01T12:00:00.000Z');
    const clock = new FakeClock(fixedNow);
    const repository = createSpyRepository();
    const service = new BookingService(repository, clock);

    await service.cancelBooking({ userId: 5, bookingId: '7' });

    expect(repository.cancelConfirmedBooking).toHaveBeenCalledWith({
      userId: 5,
      bookingId: 7,
      now: fixedNow,
    });
  });

  it('throws BookingNotFoundError when outcome is booking_not_found', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({ outcome: 'booking_not_found' });
    const service = new BookingService(repository, clock);

    await expect(
      service.cancelBooking({ userId: 5, bookingId: 10 })
    ).rejects.toThrow(BookingNotFoundError);
  });

  it('throws BookingAlreadyCancelledError when outcome is already_cancelled', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({ outcome: 'already_cancelled' });
    const service = new BookingService(repository, clock);

    await expect(
      service.cancelBooking({ userId: 5, bookingId: 10 })
    ).rejects.toThrow(BookingAlreadyCancelledError);
  });

  it('throws EventStartedError when outcome is event_started', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({ outcome: 'event_started' });
    const service = new BookingService(repository, clock);

    await expect(
      service.cancelBooking({ userId: 5, bookingId: 10 })
    ).rejects.toThrow(EventStartedError);
  });

  it('returns the booking representation with status CANCELLED, cancelledAt, and no userId', async () => {
    const clock = new FakeClock('2027-06-01T12:00:00.000Z');
    const repository = createSpyRepository({
      outcome: 'cancelled',
      booking: createCancelledBooking(),
    });
    const service = new BookingService(repository, clock);

    const result = await service.cancelBooking({ userId: 5, bookingId: 10 });

    expect(result).toEqual({
      id: 10,
      eventId: 3,
      tickets: 2,
      totalPriceCents: 5000,
      status: 'CANCELLED',
      bookedAt: new Date('2027-06-01T10:00:00.000Z'),
      cancelledAt: new Date('2027-06-01T12:00:00.000Z'),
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
