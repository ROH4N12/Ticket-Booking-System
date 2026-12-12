import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createUserWithToken } from '../helpers/authHelpers';
import { createEventInDb } from '../helpers/createEventInDb';
import { FakeClock } from '../helpers/fakeClock';
import { resetDatabase } from '../helpers/resetDatabase';

jest.setTimeout(30_000);

describe('POST /api/events/:id/book concurrency', () => {
  const clock = new FakeClock('2027-06-01T12:00:00.000Z');
  const app = createApp({ clock });

  async function createFiveUserTokens(): Promise<string[]> {
    const users = await Promise.all([
      createUserWithToken('USER'),
      createUserWithToken('USER'),
      createUserWithToken('USER'),
      createUserWithToken('USER'),
      createUserWithToken('USER'),
    ]);
    return users.map((u) => u.token);
  }

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test.each([1, 2, 3, 4, 5])(
    'round %i: prevents overselling when 20 parallel 1-ticket requests compete for 8 seats',
    async () => {
      const tokens = await createFiveUserTokens();
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        priceCents: 2500,
        seatsAvailable: 8,
      });

      const responses = await Promise.all(
        Array.from({ length: 20 }, (_v, idx) =>
          request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${tokens[idx % tokens.length]}`)
            .send({ tickets: 1 })
        )
      );

      expect(responses.some((r) => r.status >= 500)).toBe(false);
      const created = responses.filter((r) => r.status === 201);
      const conflicts = responses.filter(
        (r) => r.status === 409 && r.body?.error?.code === 'INSUFFICIENT_SEATS'
      );
      expect(created).toHaveLength(8);
      expect(conflicts).toHaveLength(12);

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(0);

      const confirmedBookings = await prisma.booking.findMany({
        where: { eventId: event.id, status: 'CONFIRMED' },
      });
      expect(confirmedBookings).toHaveLength(8);
      const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
      expect(totalTickets).toBe(8);
    }
  );

  test.each([1, 2, 3, 4, 5])(
    'round %i: maintains seat invariant across mixed parallel ticket requests for 10 seats',
    async () => {
      const tokens = await createFiveUserTokens();
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        priceCents: 3000,
        seatsAvailable: 10,
      });
      const requestedTickets = [3, 3, 3, 3, 2, 2, 1, 1, 1];

      const responses = await Promise.all(
        requestedTickets.map((tickets, idx) =>
          request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Authorization', `Bearer ${tokens[idx % tokens.length]}`)
            .send({ tickets })
        )
      );

      for (const res of responses) {
        const isValidOutcome =
          res.status === 201 ||
          (res.status === 409 && res.body?.error?.code === 'INSUFFICIENT_SEATS');
        expect(isValidOutcome).toBe(true);
      }

      const createdCount = responses.filter((r) => r.status === 201).length;
      const confirmedBookings = await prisma.booking.findMany({
        where: { eventId: event.id, status: 'CONFIRMED' },
      });
      expect(createdCount).toBe(confirmedBookings.length);

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent!.seatsAvailable).toBeGreaterThanOrEqual(0);

      const bookedTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
      expect(updatedEvent!.seatsAvailable + bookedTickets).toBe(10);
    }
  );

  it('allows only one 201 and one 409 when the same user sends 2 parallel requests for the last seat', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1500,
      seatsAvailable: 1,
    });

    const [first, second] = await Promise.all([
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 }),
      request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 }),
    ]);

    const statuses = [first.status, second.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(0);

    const bookings = await prisma.booking.findMany({ where: { eventId: event.id } });
    expect(bookings).toHaveLength(1);
  });

  it('stores totalPriceCents equal to price times tickets for every concurrent booking', async () => {
    const tokens = await createFiveUserTokens();
    const priceCents = 4200;
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents,
      seatsAvailable: 8,
    });

    const responses = await Promise.all(
      Array.from({ length: 20 }, (_v, idx) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${tokens[idx % tokens.length]}`)
          .send({ tickets: 1 })
      )
    );

    const created = responses.filter((r) => r.status === 201);
    expect(created).toHaveLength(8);

    const confirmedBookings = await prisma.booking.findMany({
      where: { eventId: event.id, status: 'CONFIRMED' },
    });
    expect(confirmedBookings).toHaveLength(8);
    for (const booking of confirmedBookings) {
      expect(booking.totalPriceCents).toBe(priceCents * booking.tickets);
    }
  });
});
