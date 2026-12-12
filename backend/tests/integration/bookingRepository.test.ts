import { prisma } from '../../src/config/prisma';
import { PrismaBookingRepository } from '../../src/repositories/bookingRepository';
import { createUserWithToken } from '../helpers/authHelpers';
import { createEventInDb } from '../helpers/createEventInDb';
import { resetDatabase } from '../helpers/resetDatabase';

describe('PrismaBookingRepository.createConfirmedBooking', () => {
  const repository = new PrismaBookingRepository(prisma);

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns booked, decreases seatsAvailable by tickets, and stores one CONFIRMED booking', async () => {
    const { user } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2500,
      seatsAvailable: 10,
    });
    const now = new Date('2027-06-01T12:00:00.000Z');

    const result = await repository.createConfirmedBooking({
      userId: user.id,
      eventId: event.id,
      tickets: 4,
      now,
    });

    expect(result.outcome).toBe('booked');
    if (result.outcome === 'booked') {
      expect(result.booking.tickets).toBe(4);
      expect(result.booking.totalPriceCents).toBe(10000);
      expect(result.booking.status).toBe('CONFIRMED');
      expect(result.booking.bookedAt).toEqual(now);
    }

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(6);

    const bookings = await prisma.booking.findMany({ where: { eventId: event.id } });
    expect(bookings).toHaveLength(1);
    expect(bookings[0].status).toBe('CONFIRMED');
  });

  it('rolls back seat decrease when booking insert fails (non-existent userId)', async () => {
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2500,
      seatsAvailable: 10,
    });
    const now = new Date('2027-06-01T12:00:00.000Z');

    await expect(
      repository.createConfirmedBooking({
        userId: 999999,
        eventId: event.id,
        tickets: 3,
        now,
      })
    ).rejects.toThrow();

    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(10);
    await expect(prisma.booking.count()).resolves.toBe(0);
  });

  it('returns event_started when event startsAt equals now', async () => {
    const { user } = await createUserWithToken('USER');
    const startInstant = new Date('2027-06-15T18:00:00.000Z');
    const event = await createEventInDb({
      startsAt: startInstant,
      seatsAvailable: 10,
    });

    const result = await repository.createConfirmedBooking({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
      now: startInstant,
    });

    expect(result).toEqual({ outcome: 'event_started' });
    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(10);
  });
});
