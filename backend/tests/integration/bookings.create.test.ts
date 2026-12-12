import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { createBookingInDb } from '../helpers/createBookingInDb';
import { createEventInDb } from '../helpers/createEventInDb';
import { FakeClock } from '../helpers/fakeClock';
import { resetDatabase } from '../helpers/resetDatabase';

describe('POST /api/events/:id/book', () => {
  const fixedNow = new Date('2027-06-01T12:00:00.000Z');
  const clock = new FakeClock(fixedNow);
  const app = createApp({ clock });

  beforeEach(async () => {
    clock.setTime(fixedNow);
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 201 with booking and nested event details and bookedAt equal to clock now', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      code: 'EVT100',
      name: 'Summer Rock Concert',
      venue: 'National Stadium',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2500,
      seatsAvailable: 20,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(Number),
      eventId: event.id,
      tickets: 3,
      totalPriceCents: 7500,
      status: 'CONFIRMED',
      bookedAt: '2027-06-01T12:00:00.000Z',
      event: {
        id: event.id,
        code: 'EVT100',
        name: 'Summer Rock Concert',
        venue: 'National Stadium',
        category: 'concert',
        startsAt: '2027-06-15T18:00:00.000Z',
      },
    });
  });

  it('never includes userId in the booking response', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(201);
    expect(response.body).not.toHaveProperty('userId');
  });

  it('computes totalPriceCents as event priceCents times tickets', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1999,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 4 });

    expect(response.status).toBe(201);
    expect(response.body.totalPriceCents).toBe(7996);
  });

  it('decreases event seatsAvailable by the booked tickets', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 15,
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 6 });

    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(9);
  });

  it('stores booking with token userId, eventId, tickets, totalPriceCents, CONFIRMED, and cancelledAt null', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1500,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    const saved = await prisma.booking.findUnique({ where: { id: response.body.id } });
    expect(saved).not.toBeNull();
    expect(saved?.userId).toBe(user.id);
    expect(saved?.eventId).toBe(event.id);
    expect(saved?.tickets).toBe(2);
    expect(saved?.totalPriceCents).toBe(3000);
    expect(saved?.status).toBe('CONFIRMED');
    expect(saved?.cancelledAt).toBeNull();
  });

  it('does not change stored booking totalPriceCents when event price changes later', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2000,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    await prisma.event.update({
      where: { id: event.id },
      data: { priceCents: 9999 },
    });

    const saved = await prisma.booking.findUnique({ where: { id: response.body.id } });
    expect(saved?.totalPriceCents).toBe(4000);
  });

  it('succeeds when booking all remaining seats leaving 0 seats', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 5,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 5 });

    expect(response.status).toBe(201);
    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(0);
  });

  it('returns 409 INSUFFICIENT_SEATS when tickets exceed seatsAvailable without changing seats or creating booking', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 3,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 4 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('INSUFFICIENT_SEATS');
    const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchanged?.seatsAvailable).toBe(3);
    await expect(prisma.booking.count()).resolves.toBe(0);
  });

  it('returns 409 INSUFFICIENT_SEATS for a sold-out event', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 0,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('INSUFFICIENT_SEATS');
  });

  test.each<[string, unknown]>([
    ['zero', 0],
    ['negative', -1],
    ['decimal', 1.5],
    ['string', '2'],
    ['null', null],
    ['boolean', true],
    ['array', []],
    ['object', {}],
  ])(
    'returns 400 VALIDATION_ERROR for invalid ticket count (%s) without changing seats or creating booking',
    async (_label, tickets) => {
      const { token } = await createUserWithToken('USER');
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        seatsAvailable: 10,
      });

      const response = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.seatsAvailable).toBe(10);
      await expect(prisma.booking.count()).resolves.toBe(0);
    }
  );

  it('returns 400 VALIDATION_ERROR when request body is missing', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 VALIDATION_ERROR when request body is empty', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 409 EVENT_STARTED for an event that started in the past without changing seats or creating booking', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-05-01T12:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');
    const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchanged?.seatsAvailable).toBe(10);
    await expect(prisma.booking.count()).resolves.toBe(0);
  });

  it('returns 409 EVENT_STARTED when event startsAt equals clock now', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: fixedNow,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');
  });

  it('returns 201 when event startsAt is one millisecond after clock now', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date(fixedNow.getTime() + 1),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(201);
  });

  it('returns EVENT_STARTED rather than INSUFFICIENT_SEATS for a started event with too many tickets', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-05-01T12:00:00.000Z'),
      seatsAvailable: 1,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 5 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');
  });

  it('returns 404 EVENT_NOT_FOUND for an unknown event', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .post('/api/events/999999/book')
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('returns 404 EVENT_NOT_FOUND for a soft-deleted event', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      deletedAt: new Date('2027-05-01T00:00:00.000Z'),
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  test.each(['abc', '0', '-1'])(
    'returns 400 VALIDATION_ERROR for invalid event id %p',
    async (invalidId) => {
      const { token } = await createUserWithToken('USER');

      const response = await request(app)
        .post(`/api/events/${invalidId}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    }
  );

  it('returns 400 VALIDATION_ERROR rather than 404 when tickets are invalid on an unknown event', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .post('/api/events/999999/book')
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 0 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('ignores userId, status, totalPriceCents, and extra fields in request body', async () => {
    const { user, token } = await createUserWithToken('USER');
    const otherUser = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2000,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        tickets: 2,
        userId: otherUser.user.id,
        status: 'CANCELLED',
        totalPriceCents: 1,
        extraField: 'ignored',
      });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('CONFIRMED');
    expect(response.body.totalPriceCents).toBe(4000);

    const saved = await prisma.booking.findUnique({ where: { id: response.body.id } });
    expect(saved?.userId).toBe(user.id);
  });

  it('allows the same user to book the same event twice creating two bookings', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });

    const first = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });
    const second = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(first.body.id).not.toBe(second.body.id);

    const bookings = await prisma.booking.findMany({
      where: { userId: user.id, eventId: event.id },
    });
    expect(bookings).toHaveLength(2);
  });

  it('allows an ADMIN token to book tickets', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
  });

  it('returns 401 UNAUTHENTICATED when no token is provided', async () => {
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 401 TOKEN_EXPIRED for an expired token', async () => {
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });
    const expiredToken = jwt.sign({ sub: '1', role: 'USER' }, env.jwtSecret, {
      expiresIn: -10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${expiredToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('books an event priced at 0 with totalPriceCents 0', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 0,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(201);
    expect(response.body.totalPriceCents).toBe(0);
  });

  it('returns 400 VALIDATION_ERROR when total exceeds 2147483647 without changing seats or creating booking', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2000000000,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchanged?.seatsAvailable).toBe(10);
    await expect(prisma.booking.count()).resolves.toBe(0);
  });

  it('does not modify existing bookings or other events seats when a booking fails', async () => {
    const { user, token } = await createUserWithToken('USER');
    const targetEvent = await createEventInDb({
      code: 'TGT1',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 2,
    });
    const otherEvent = await createEventInDb({
      code: 'OTH1',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 12,
    });
    const existingBooking = await createBookingInDb({
      userId: user.id,
      eventId: otherEvent.id,
      tickets: 2,
      totalPriceCents: 5000,
    });

    const response = await request(app)
      .post(`/api/events/${targetEvent.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 5 });

    expect(response.status).toBe(409);

    const otherAfter = await prisma.event.findUnique({ where: { id: otherEvent.id } });
    expect(otherAfter?.seatsAvailable).toBe(12);

    const bookingAfter = await prisma.booking.findUnique({
      where: { id: existingBooking.id },
    });
    expect(bookingAfter).toEqual(existingBooking);
  });
});
