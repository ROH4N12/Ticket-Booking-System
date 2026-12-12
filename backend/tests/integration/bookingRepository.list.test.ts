import { prisma } from '../../src/config/prisma';
import { PrismaBookingRepository } from '../../src/repositories/bookingRepository';
import { createUserWithToken } from '../helpers/authHelpers';
import { createBookingInDb } from '../helpers/createBookingInDb';
import { createEventInDb } from '../helpers/createEventInDb';
import { resetDatabase } from '../helpers/resetDatabase';

describe('PrismaBookingRepository.findByUserId', () => {
  const repository = new PrismaBookingRepository(prisma);

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns only the specified user bookings', async () => {
    const firstUser = await createUserWithToken('USER');
    const secondUser = await createUserWithToken('USER');
    const event = await createEventInDb();
    const ownBooking = await createBookingInDb({
      userId: firstUser.user.id,
      eventId: event.id,
    });
    await createBookingInDb({
      userId: secondUser.user.id,
      eventId: event.id,
    });

    const result = await repository.findByUserId(firstUser.user.id);

    expect(result.map((b) => b.id)).toEqual([ownBooking.id]);
  });

  it('orders bookings by bookedAt descending', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb();
    const older = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: new Date('2027-05-01T10:00:00.000Z'),
    });
    const newer = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: new Date('2027-05-02T10:00:00.000Z'),
    });

    const result = await repository.findByUserId(user.id);

    expect(result.map((b) => b.id)).toEqual([newer.id, older.id]);
  });

  it('orders bookings with the same bookedAt by id descending', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb();
    const sameTime = new Date('2027-05-01T10:00:00.000Z');
    const first = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: sameTime,
    });
    const second = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: sameTime,
    });

    const result = await repository.findByUserId(user.id);

    expect(result.map((b) => b.id)).toEqual([second.id, first.id]);
  });

  it('includes bookings of a soft-deleted event with the event summary', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb({
      code: 'DEL1',
      name: 'Deleted Concert',
      venue: 'Old Venue',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      deletedAt: new Date('2027-05-10T00:00:00.000Z'),
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
    });

    const result = await repository.findByUserId(user.id);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(booking.id);
    expect(result[0].event).toEqual({
      id: event.id,
      code: 'DEL1',
      name: 'Deleted Concert',
      venue: 'Old Venue',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
    });
  });

  it('includes cancelled bookings', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb();
    const cancelled = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      status: 'CANCELLED',
      cancelledAt: new Date('2027-05-05T10:00:00.000Z'),
    });

    const result = await repository.findByUserId(user.id);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(cancelled.id);
    expect(result[0].status).toBe('CANCELLED');
  });
});
