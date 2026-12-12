import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createUserWithToken } from '../helpers/authHelpers';
import { createBookingInDb } from '../helpers/createBookingInDb';
import { createEventInDb } from '../helpers/createEventInDb';
import { FakeClock } from '../helpers/fakeClock';
import { resetDatabase } from '../helpers/resetDatabase';

jest.setTimeout(30_000);

describe('POST /api/bookings/:id/cancel concurrency', () => {
  const clock = new FakeClock('2027-06-01T12:00:00.000Z');
  const app = createApp({ clock });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test.each([1, 2, 3, 4, 5])(
    'round %i: restores seats only once when 10 parallel cancel requests hit one confirmed booking',
    async () => {
      const { user, token } = await createUserWithToken('USER');
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        seatsAvailable: 2,
      });
      const booking = await createBookingInDb({
        userId: user.id,
        eventId: event.id,
        tickets: 3,
      });

      const responses = await Promise.all(
        Array.from({ length: 10 }, () =>
          request(app)
            .post(`/api/bookings/${booking.id}/cancel`)
            .set('Authorization', `Bearer ${token}`)
        )
      );

      expect(responses.some((r) => r.status >= 500)).toBe(false);
      const ok = responses.filter((r) => r.status === 200);
      const alreadyCancelled = responses.filter(
        (r) =>
          r.status === 409 && r.body?.error?.code === 'BOOKING_ALREADY_CANCELLED'
      );
      expect(ok).toHaveLength(1);
      expect(alreadyCancelled).toHaveLength(9);

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(5);

      const updatedBooking = await prisma.booking.findUnique({
        where: { id: booking.id },
      });
      expect(updatedBooking?.status).toBe('CANCELLED');
      expect(updatedBooking?.cancelledAt).not.toBeNull();
    }
  );

  test.each([1, 2, 3, 4, 5])(
    'round %i: preserves seat invariant when one 5-ticket cancel races with five 1-ticket bookings',
    async () => {
      const owner = await createUserWithToken('USER');
      const otherUsers = await Promise.all([
        createUserWithToken('USER'),
        createUserWithToken('USER'),
        createUserWithToken('USER'),
        createUserWithToken('USER'),
        createUserWithToken('USER'),
      ]);
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        seatsAvailable: 0,
      });
      const booking = await createBookingInDb({
        userId: owner.user.id,
        eventId: event.id,
        tickets: 5,
      });

      const cancelPromise = request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${owner.token}`);
      const bookPromises = otherUsers.map((u) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${u.token}`)
          .send({ tickets: 1 })
      );

      const responses = await Promise.all([cancelPromise, ...bookPromises]);

      expect(responses.some((r) => r.status >= 500)).toBe(false);
      for (const res of responses) {
        const isValid =
          res.status === 200 ||
          res.status === 201 ||
          (res.status === 409 && res.body?.error?.code === 'INSUFFICIENT_SEATS');
        expect(isValid).toBe(true);
      }

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent!.seatsAvailable).toBeGreaterThanOrEqual(0);

      const confirmedBookings = await prisma.booking.findMany({
        where: { eventId: event.id, status: 'CONFIRMED' },
      });
      const confirmedTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
      expect(updatedEvent!.seatsAvailable + confirmedTickets).toBe(5);
    }
  );

  test.each([1, 2, 3, 4, 5])(
    'round %i: restores seats cleanly when two bookings cancel in parallel with a duplicate cancel on the first',
    async () => {
      const firstUser = await createUserWithToken('USER');
      const secondUser = await createUserWithToken('USER');
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        seatsAvailable: 1,
      });
      const firstBooking = await createBookingInDb({
        userId: firstUser.user.id,
        eventId: event.id,
        tickets: 2,
      });
      const secondBooking = await createBookingInDb({
        userId: secondUser.user.id,
        eventId: event.id,
        tickets: 2,
      });

      const responses = await Promise.all([
        request(app)
          .post(`/api/bookings/${firstBooking.id}/cancel`)
          .set('Authorization', `Bearer ${firstUser.token}`),
        request(app)
          .post(`/api/bookings/${secondBooking.id}/cancel`)
          .set('Authorization', `Bearer ${secondUser.token}`),
        request(app)
          .post(`/api/bookings/${firstBooking.id}/cancel`)
          .set('Authorization', `Bearer ${firstUser.token}`),
      ]);

      expect(responses.filter((r) => r.status === 200)).toHaveLength(2);
      expect(
        responses.filter(
          (r) =>
            r.status === 409 && r.body?.error?.code === 'BOOKING_ALREADY_CANCELLED'
        )
      ).toHaveLength(1);

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(5);
    }
  );
});
