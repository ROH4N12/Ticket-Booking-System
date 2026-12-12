import {
  BookingRepository,
  BookingWithEvent,
} from '../../src/repositories/bookingRepository';
import { BookingService } from '../../src/services/bookingService';
import { FakeClock } from '../helpers/fakeClock';

function makeBookingWithEvent(
  overrides: Partial<BookingWithEvent> = {}
): BookingWithEvent {
  return {
    id: 1,
    userId: 5,
    eventId: 3,
    tickets: 2,
    totalPriceCents: 5000,
    status: 'CONFIRMED',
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
  rows: BookingWithEvent[] = []
): BookingRepository & { findByUserId: jest.Mock } {
  return {
    createConfirmedBooking: jest.fn(),
    cancelConfirmedBooking: jest.fn(),
    findByUserId: jest.fn(async () => rows),
  } as unknown as BookingRepository & { findByUserId: jest.Mock };
}

describe('BookingService.listMyBookings', () => {
  it('calls findByUserId with the user id', async () => {
    const repository = createSpyRepository([]);
    const service = new BookingService(
      repository,
      new FakeClock('2027-06-01T12:00:00.000Z')
    );

    await service.listMyBookings(42);

    expect(repository.findByUserId).toHaveBeenCalledTimes(1);
    expect(repository.findByUserId).toHaveBeenCalledWith(42);
  });

  it('returns an empty array when the repository returns none', async () => {
    const repository = createSpyRepository([]);
    const service = new BookingService(
      repository,
      new FakeClock('2027-06-01T12:00:00.000Z')
    );

    const result = await service.listMyBookings(42);

    expect(result).toEqual([]);
  });

  it('does not include userId on returned bookings even if present on repository rows', async () => {
    const row = makeBookingWithEvent({ id: 9, userId: 42 });
    const repository = createSpyRepository([row]);
    const service = new BookingService(
      repository,
      new FakeClock('2027-06-01T12:00:00.000Z')
    );

    const result = await service.listMyBookings(42);

    expect(result).toHaveLength(1);
    expect(result[0]).not.toHaveProperty('userId');
  });

  it('preserves the order returned by the repository', async () => {
    const first = makeBookingWithEvent({
      id: 10,
      bookedAt: new Date('2027-06-02T12:00:00.000Z'),
    });
    const second = makeBookingWithEvent({
      id: 5,
      bookedAt: new Date('2027-06-01T12:00:00.000Z'),
    });
    const repository = createSpyRepository([first, second]);
    const service = new BookingService(
      repository,
      new FakeClock('2027-06-01T12:00:00.000Z')
    );

    const result = await service.listMyBookings(42);

    expect(result.map((booking) => booking.id)).toEqual([10, 5]);
  });
});
