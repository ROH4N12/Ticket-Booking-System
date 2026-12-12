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

describe('POST /api/bookings/:id/cancel', () => {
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

  it('returns 200 with cancelled booking and nested event details for the owner', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      code: 'EVT100',
      name: 'Summer Rock Concert',
      venue: 'National Stadium',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2500,
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
      totalPriceCents: 5000,
      bookedAt: new Date('2027-05-30T10:00:00.000Z'),
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: booking.id,
      eventId: event.id,
      tickets: 2,
      totalPriceCents: 5000,
      status: 'CANCELLED',
      bookedAt: '2027-05-30T10:00:00.000Z',
      cancelledAt: '2027-06-01T12:00:00.000Z',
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

  it('never includes userId in the cancel response', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });
    const booking = await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).not.toHaveProperty('userId');
  });

  it('keeps totalPriceCents unchanged after cancelling', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      totalPriceCents: 7500,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.totalPriceCents).toBe(7500);
    const saved = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(saved?.totalPriceCents).toBe(7500);
  });

  it('increases event seatsAvailable by the booking tickets', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 12,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 4,
    });

    await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(16);
  });

  it('updates stored booking status to CANCELLED and sets cancelledAt', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });
    const booking = await createBookingInDb({ userId: user.id, eventId: event.id });

    await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    const saved = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(saved?.status).toBe('CANCELLED');
    expect(saved?.cancelledAt).toEqual(fixedNow);
  });

  it('restores event seats to their original value after booking 3 tickets and cancelling', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 20,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(cancelRes.status).toBe(200);
    const afterEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(afterEvent?.seatsAvailable).toBe(20);
  });

  it('returns 409 BOOKING_ALREADY_CANCELLED on second cancel without increasing seats twice', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
    });

    await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    const secondRes = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(secondRes.status).toBe(409);
    expect(secondRes.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');
    const afterEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(afterEvent?.seatsAvailable).toBe(13);
  });

  it('returns 404 BOOKING_NOT_FOUND for another user booking without changing booking or seats', async () => {
    const owner = await createUserWithToken('USER');
    const other = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: owner.user.id,
      eventId: event.id,
      tickets: 2,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${other.token}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('BOOKING_NOT_FOUND');
    const unchangedBooking = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(unchangedBooking?.status).toBe('CONFIRMED');
    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(10);
  });

  it('returns 404 BOOKING_NOT_FOUND when an admin tries to cancel another user booking', async () => {
    const owner = await createUserWithToken('USER');
    const admin = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: owner.user.id,
      eventId: event.id,
      tickets: 2,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('BOOKING_NOT_FOUND');
    const unchangedBooking = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(unchangedBooking?.status).toBe('CONFIRMED');
    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(10);
  });

  it('allows an admin to cancel their own booking', async () => {
    const admin = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: admin.user.id,
      eventId: event.id,
      tickets: 2,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('CANCELLED');
  });

  it('returns 404 BOOKING_NOT_FOUND for an unknown booking id', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .post('/api/bookings/999999/cancel')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('BOOKING_NOT_FOUND');
  });

  test.each(['abc', '0', '-1'])(
    'returns 400 VALIDATION_ERROR for invalid booking id %p',
    async (invalidId) => {
      const { token } = await createUserWithToken('USER');

      const response = await request(app)
        .post(`/api/bookings/${invalidId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    }
  );

  it('returns 409 EVENT_STARTED when event has already started without changing booking or seats', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-05-01T12:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');
    const unchangedBooking = await prisma.booking.findUnique({ where: { id: booking.id } });
    expect(unchangedBooking?.status).toBe('CONFIRMED');
    const unchangedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchangedEvent?.seatsAvailable).toBe(10);
  });

  it('returns 409 EVENT_STARTED when event startsAt equals clock now', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: fixedNow, seatsAvailable: 10 });
    const booking = await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');
  });

  it('returns 200 when event startsAt is one millisecond after clock now', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date(fixedNow.getTime() + 1),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  it('returns 409 BOOKING_ALREADY_CANCELLED rather than EVENT_STARTED for an already cancelled booking on a started event', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-05-01T12:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      status: 'CANCELLED',
      cancelledAt: new Date('2027-04-20T00:00:00.000Z'),
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');
  });

  it('returns 404 BOOKING_NOT_FOUND rather than 409 for another user booking on a started event', async () => {
    const owner = await createUserWithToken('USER');
    const other = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-05-01T12:00:00.000Z'),
      seatsAvailable: 10,
    });
    const booking = await createBookingInDb({
      userId: owner.user.id,
      eventId: event.id,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${other.token}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('BOOKING_NOT_FOUND');
  });

  it('returns 401 UNAUTHENTICATED when no token is provided', async () => {
    const response = await request(app).post('/api/bookings/1/cancel');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 401 TOKEN_EXPIRED for an expired token', async () => {
    const expiredToken = jwt.sign({ sub: '1', role: 'USER' }, env.jwtSecret, {
      expiresIn: -10,
    });

    const response = await request(app)
      .post('/api/bookings/1/cancel')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('does not change other bookings or other events seats when cancelling', async () => {
    const { user, token } = await createUserWithToken('USER');
    const targetEvent = await createEventInDb({
      code: 'TGT1',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });
    const otherEvent = await createEventInDb({
      code: 'OTH1',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 20,
    });
    const targetBooking = await createBookingInDb({
      userId: user.id,
      eventId: targetEvent.id,
      tickets: 2,
    });
    const otherBooking = await createBookingInDb({
      userId: user.id,
      eventId: otherEvent.id,
      tickets: 5,
    });

    const response = await request(app)
      .post(`/api/bookings/${targetBooking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    const otherEventAfter = await prisma.event.findUnique({ where: { id: otherEvent.id } });
    expect(otherEventAfter?.seatsAvailable).toBe(20);
    const otherBookingAfter = await prisma.booking.findUnique({
      where: { id: otherBooking.id },
    });
    expect(otherBookingAfter).toEqual(otherBooking);
  });

  it('cancels a booking for a soft-deleted unstarted event and restores seats on that row', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 6,
      deletedAt: new Date('2027-05-20T00:00:00.000Z'),
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 4,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it('allows seats released by cancellation to be booked again via POST /api/events/:id/book', async () => {
    const firstUser = await createUserWithToken('USER');
    const secondUser = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 2,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${firstUser.token}`)
      .send({ tickets: 2 });
    expect(bookRes.status).toBe(201);

    const soldOutRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${secondUser.token}`)
      .send({ tickets: 1 });
    expect(soldOutRes.status).toBe(409);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${firstUser.token}`);
    expect(cancelRes.status).toBe(200);

    const rebookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${secondUser.token}`)
      .send({ tickets: 2 });
    expect(rebookRes.status).toBe(201);
  });

  it('ignores extra fields in request body (userId, status, tickets)', async () => {
    const { user, token } = await createUserWithToken('USER');
    const otherUser = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        userId: otherUser.user.id,
        status: 'CONFIRMED',
        tickets: 99,
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('CANCELLED');
    expect(response.body.tickets).toBe(2);
  });

  it('succeeds when request body is empty or missing', async () => {
    const { user, token } = await createUserWithToken('USER');
    const event = await createEventInDb({ startsAt: new Date('2027-06-15T18:00:00.000Z') });
    const booking = await createBookingInDb({ userId: user.id, eventId: event.id });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('CANCELLED');
  });
});
