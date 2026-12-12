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

describe('GET /api/bookings/me', () => {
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

  it('returns 200 with { bookings: [...] } for an authenticated user', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.bookings)).toBe(true);
    expect(response.body.bookings).toHaveLength(1);
  });

  it('returns { bookings: [] } when the user has no bookings', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ bookings: [] });
  });

  it('returns all booking fields and event summary with cancelledAt null while confirmed', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      code: 'EVT100',
      name: 'Summer Rock Concert',
      venue: 'National Stadium',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
      totalPriceCents: 5000,
      bookedAt: new Date('2027-05-30T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings[0]).toEqual({
      id: booking.id,
      eventId: event.id,
      tickets: 2,
      totalPriceCents: 5000,
      status: 'CONFIRMED',
      bookedAt: '2027-05-30T10:00:00.000Z',
      cancelledAt: null,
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

  it('never includes userId anywhere in the response', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(JSON.stringify(response.body)).not.toContain('"userId"');
  });

  it('omits priceCents, seatsAvailable, and deletedAt from the nested event summary', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    const eventSummary = response.body.bookings[0].event;
    expect(eventSummary).not.toHaveProperty('priceCents');
    expect(eventSummary).not.toHaveProperty('seatsAvailable');
    expect(eventSummary).not.toHaveProperty('deletedAt');
  });

  it('returns only the caller own bookings and never another user bookings', async () => {
    const caller = await createUserWithToken('USER');
    const other = await createUserWithToken('USER');
    const event = await createEventInDb();
    const callerBooking = await createBookingInDb({
      userId: caller.user.id,
      eventId: event.id,
    });
    await createBookingInDb({
      userId: other.user.id,
      eventId: event.id,
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${caller.token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings.map((b: { id: number }) => b.id)).toEqual([
      callerBooking.id,
    ]);
  });

  it('returns only the admin own bookings when called with an ADMIN token', async () => {
    const admin = await createAdminWithToken();
    const regularUser = await createUserWithToken('USER');
    const event = await createEventInDb();
    const adminBooking = await createBookingInDb({
      userId: admin.user.id,
      eventId: event.id,
    });
    await createBookingInDb({
      userId: regularUser.user.id,
      eventId: event.id,
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings.map((b: { id: number }) => b.id)).toEqual([
      adminBooking.id,
    ]);
  });

  it('sorts bookings newest first by bookedAt descending', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    const older = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: new Date('2027-05-01T10:00:00.000Z'),
    });
    const newer = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: new Date('2027-05-03T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings.map((b: { id: number }) => b.id)).toEqual([
      newer.id,
      older.id,
    ]);
  });

  it('orders bookings with the same bookedAt by id descending', async () => {
    const { user, token } = await createUserWithToken('USER');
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

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings.map((b: { id: number }) => b.id)).toEqual([
      second.id,
      first.id,
    ]);
  });

  it('returns both CONFIRMED and CANCELLED bookings with cancelledAt ISO string on cancelled', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    const confirmed = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: new Date('2027-05-02T10:00:00.000Z'),
      status: 'CONFIRMED',
    });
    const cancelled = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      bookedAt: new Date('2027-05-01T10:00:00.000Z'),
      status: 'CANCELLED',
      cancelledAt: new Date('2027-05-01T15:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings[0].id).toBe(confirmed.id);
    expect(response.body.bookings[0].cancelledAt).toBeNull();
    expect(response.body.bookings[1].id).toBe(cancelled.id);
    expect(response.body.bookings[1].status).toBe('CANCELLED');
    expect(response.body.bookings[1].cancelledAt).toBe('2027-05-01T15:00:00.000Z');
  });

  it('keeps totalPriceCents on a cancelled booking', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      totalPriceCents: 9000,
      status: 'CANCELLED',
      cancelledAt: new Date('2027-05-01T15:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings[0].totalPriceCents).toBe(9000);
  });

  it('lists a booking of a soft-deleted event with its event details', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      code: 'DEL1',
      name: 'Soft Deleted Event',
      deletedAt: new Date('2027-05-10T00:00:00.000Z'),
    });
    await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings[0].event.code).toBe('DEL1');
    expect(response.body.bookings[0].event.name).toBe('Soft Deleted Event');
  });

  it('keeps the listed booking total unchanged when the event price changes after booking', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      priceCents: 2000,
      seatsAvailable: 10,
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
    });
    await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
      totalPriceCents: 4000,
    });
    await prisma.event.update({
      where: { id: event.id },
      data: { priceCents: 9999 },
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings[0].totalPriceCents).toBe(4000);
  });

  it('reflects a booking created via POST /api/events/:id/book and updated to CANCELLED after POST /api/bookings/:id/cancel', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2500,
      seatsAvailable: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });
    expect(bookRes.status).toBe(201);

    const beforeCancel = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);
    expect(beforeCancel.status).toBe(200);
    expect(beforeCancel.body.bookings[0].status).toBe('CONFIRMED');

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);
    expect(cancelRes.status).toBe(200);

    const afterCancel = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);
    expect(afterCancel.status).toBe(200);
    expect(afterCancel.body.bookings[0].status).toBe('CANCELLED');
  });

  it('returns all 30 bookings without pagination', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    await Promise.all(
      Array.from({ length: 30 }, (_v, idx) =>
        createBookingInDb({
          userId: user.id,
          eventId: event.id,
          bookedAt: new Date(Date.UTC(2027, 4, 1, 0, idx, 0)),
        })
      )
    );

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(30);
  });

  it('ignores query parameters and returns 200', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb();
    await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .get('/api/bookings/me?page=99&status=CANCELLED')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
  });

  it('returns 401 UNAUTHENTICATED when no token is provided', async () => {
    const response = await request(app).get('/api/bookings/me');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 401 TOKEN_EXPIRED for an expired token', async () => {
    const expiredToken = jwt.sign({ sub: '1', role: 'USER' }, env.jwtSecret, {
      expiresIn: -10,
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('does not treat /api/bookings/me as a booking id', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });
});
