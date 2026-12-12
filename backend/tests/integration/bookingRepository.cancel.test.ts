import { prisma } from '../../src/config/prisma';
import { PrismaBookingRepository } from '../../src/repositories/bookingRepository';
import { createUserWithToken } from '../helpers/authHelpers';
import { createBookingInDb } from '../helpers/createBookingInDb';
import { createEventInDb } from '../helpers/createEventInDb';
import { resetDatabase } from '../helpers/resetDatabase';

describe('PrismaBookingRepository.cancelConfirmedBooking', () => {
  const repository = new PrismaBookingRepository(prisma);

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns cancelled, sets CANCELLED and cancelledAt, and increases event seats', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 7,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      totalPriceCents: 7500,
    });
    const now = new Date('2027-06-01T12:00:00.000Z');

    const result = await repository.cancelConfirmedBooking({
      userId: user.id,
      bookingId: booking.id,
      now,
    });

    expect(result.outcome).toBe('cancelled');
    if (result.outcome === 'cancelled') {
      expect(result.booking.status).toBe('CANCELLED');
      expect(result.booking.cancelledAt).toEqual(now);
    }

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it('returns booking_not_found and changes nothing when owned by another user', async () => {
    const owner = await createUserWithToken('USER');
    const other = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 7,
    });
    const booking = await createBookingInDb({
      userId: owner.user.id,
      eventId: event.id,
      tickets: 3,
    });

    const result = await repository.cancelConfirmedBooking({
      userId: other.user.id,
      bookingId: booking.id,
      now: new Date('2027-06-01T12:00:00.000Z'),
    });

    expect(result).toEqual({ outcome: 'booking_not_found' });
    const unchangedBooking = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(unchangedBooking?.status).toBe('CONFIRMED');
    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(7);
  });

  it('returns booking_not_found for an unknown booking id', async () => {
    const { user } = await createUserWithToken('USER');

    const result = await repository.cancelConfirmedBooking({
      userId: user.id,
      bookingId: 999999,
      now: new Date('2027-06-01T12:00:00.000Z'),
    });

    expect(result).toEqual({ outcome: 'booking_not_found' });
  });

  it('returns already_cancelled and does not change seats again for a cancelled booking', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      status: 'CANCELLED',
      cancelledAt: new Date('2027-06-01T11:00:00.000Z'),
    });

    const result = await repository.cancelConfirmedBooking({
      userId: user.id,
      bookingId: booking.id,
      now: new Date('2027-06-01T12:00:00.000Z'),
    });

    expect(result).toEqual({ outcome: 'already_cancelled' });
    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(10);
  });

  it('returns event_started with booking still CONFIRMED and seats unchanged when startsAt equals now', async () => {
    const { user } = await createUserWithToken('USER');
    const startInstant = new Date('2027-06-15T18:00:00.000Z');
    const event = await createEventInDb({
      startsAt: startInstant,
      seatsAvailable: 7,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
    });

    const result = await repository.cancelConfirmedBooking({
      userId: user.id,
      bookingId: booking.id,
      now: startInstant,
    });

    expect(result).toEqual({ outcome: 'event_started' });
    const unchangedBooking = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(unchangedBooking?.status).toBe('CONFIRMED');
    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(7);
  });

  it('cancels a booking for a soft-deleted unstarted event and restores seats on that row', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 5,
      deletedAt: new Date('2027-05-20T00:00:00.000Z'),
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 4,
    });

    const result = await repository.cancelConfirmedBooking({
      userId: user.id,
      bookingId: booking.id,
      now: new Date('2027-06-01T12:00:00.000Z'),
    });

    expect(result.outcome).toBe('cancelled');
    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(9);
  });
});
