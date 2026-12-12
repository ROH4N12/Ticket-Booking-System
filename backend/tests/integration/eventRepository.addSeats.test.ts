import { prisma } from '../../src/config/prisma';
import { PrismaEventRepository } from '../../src/repositories/eventRepository';
import { createEventInDb } from '../helpers/createEventInDb';
import { resetDatabase } from '../helpers/resetDatabase';

const MAX_PG_INT32 = 2_147_483_647;

describe('PrismaEventRepository.addSeats', () => {
  const repository = new PrismaEventRepository(prisma);
  const now = new Date('2027-06-01T12:00:00.000Z');

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns added and increases seatsAvailable by the requested seats', async () => {
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });

    const result = await repository.addSeats({
      eventId: event.id,
      seats: 15,
      now,
    });

    expect(result.outcome).toBe('added');
    if (result.outcome === 'added') {
      expect(result.event.seatsAvailable).toBe(25);
    }

    const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updated.seatsAvailable).toBe(25);
  });

  it('returns event_not_found and leaves a soft-deleted event unchanged', async () => {
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
      deletedAt: new Date('2027-05-01T00:00:00.000Z'),
    });

    const result = await repository.addSeats({
      eventId: event.id,
      seats: 5,
      now,
    });

    expect(result).toEqual({ outcome: 'event_not_found' });

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(10);
  });

  it('returns event_not_found for an unknown event id', async () => {
    const result = await repository.addSeats({
      eventId: 999999,
      seats: 5,
      now,
    });

    expect(result).toEqual({ outcome: 'event_not_found' });
  });

  it('returns event_started and leaves seats unchanged when startsAt equals now', async () => {
    const event = await createEventInDb({
      startsAt: now,
      seatsAvailable: 10,
    });

    const result = await repository.addSeats({
      eventId: event.id,
      seats: 5,
      now,
    });

    expect(result).toEqual({ outcome: 'event_started' });

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(10);
  });

  it('returns seat_limit_exceeded and leaves seats unchanged when total would exceed 2147483647', async () => {
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: MAX_PG_INT32 - 4,
    });

    const result = await repository.addSeats({
      eventId: event.id,
      seats: 5,
      now,
    });

    expect(result).toEqual({ outcome: 'seat_limit_exceeded' });

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(MAX_PG_INT32 - 4);
  });

  it('returns added when the resulting seats equal exactly 2147483647', async () => {
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: MAX_PG_INT32 - 5,
    });

    const result = await repository.addSeats({
      eventId: event.id,
      seats: 5,
      now,
    });

    expect(result.outcome).toBe('added');
    if (result.outcome === 'added') {
      expect(result.event.seatsAvailable).toBe(MAX_PG_INT32);
    }
  });
});
