import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { createEventInDb } from '../helpers/createEventInDb';
import { FakeClock } from '../helpers/fakeClock';
import { resetDatabase } from '../helpers/resetDatabase';

jest.setTimeout(30_000);

describe('POST /api/events/:id/add-seats concurrency', () => {
  const clock = new FakeClock('2027-06-01T12:00:00.000Z');
  const app = createApp({ clock });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test.each([1, 2, 3, 4, 5])(
    'round %i: applies 10 parallel add-seats requests of 5 each with no lost updates',
    async () => {
      const { token: adminToken } = await createAdminWithToken();
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        seatsAvailable: 0,
      });

      const responses = await Promise.all(
        Array.from({ length: 10 }, () =>
          request(app)
            .post(`/api/events/${event.id}/add-seats`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ seats: 5 })
        )
      );

      expect(responses.every((r) => r.status === 200)).toBe(true);

      const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
      expect(updated.seatsAvailable).toBe(50);
    }
  );

  test.each([1, 2, 3, 4, 5])(
    'round %i: preserves seat conservation under parallel add-seats and booking requests',
    async () => {
      const { token: adminToken } = await createAdminWithToken();
      const users = await Promise.all([
        createUserWithToken('USER'),
        createUserWithToken('USER'),
        createUserWithToken('USER'),
        createUserWithToken('USER'),
        createUserWithToken('USER'),
      ]);
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        priceCents: 2500,
        seatsAvailable: 5,
      });

      const addRequests = Array.from({ length: 5 }, () =>
        request(app)
          .post(`/api/events/${event.id}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ seats: 10 })
      );

      const bookRequests = Array.from({ length: 10 }, (_v, idx) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${users[idx % users.length].token}`)
          .send({ tickets: 1 })
      );

      const [addResponses, bookResponses] = await Promise.all([
        Promise.all(addRequests),
        Promise.all(bookRequests),
      ]);

      expect(addResponses.some((r) => r.status >= 500)).toBe(false);
      expect(bookResponses.some((r) => r.status >= 500)).toBe(false);
      expect(addResponses.every((r) => r.status === 200)).toBe(true);
      expect(
        bookResponses.every(
          (r) =>
            r.status === 201 ||
            (r.status === 409 && r.body?.error?.code === 'INSUFFICIENT_SEATS')
        )
      ).toBe(true);

      const updatedEvent = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
      expect(updatedEvent.seatsAvailable).toBeGreaterThanOrEqual(0);

      const confirmedBookings = await prisma.booking.findMany({
        where: { eventId: event.id, status: 'CONFIRMED' },
      });
      const bookedTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
      expect(updatedEvent.seatsAvailable).toBe(5 + 50 - bookedTickets);
    }
  );
});
