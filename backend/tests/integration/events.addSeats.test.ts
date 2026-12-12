import request from 'supertest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';
import { TokenService } from '../../src/services/tokenService';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { createBookingInDb } from '../helpers/createBookingInDb';
import { createEventInDb } from '../helpers/createEventInDb';
import { FakeClock } from '../helpers/fakeClock';
import { resetDatabase } from '../helpers/resetDatabase';

const MAX_PG_INT32 = 2_147_483_647;

describe('POST /api/events/:id/add-seats', () => {
  const fixedNow = new Date('2027-06-01T12:00:00.000Z');
  const clock = new FakeClock(fixedNow);
  const app = createApp({ clock });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 200 with public event fields and no deletedAt for an admin', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      code: 'EVT100',
      name: 'Rock Night',
      venue: 'Main Arena',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 3500,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 25 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: event.id,
      code: 'EVT100',
      name: 'Rock Night',
      venue: 'Main Arena',
      category: 'concert',
      startsAt: '2027-06-15T18:00:00.000Z',
      priceCents: 3500,
      seatsAvailable: 35,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    expect(response.body).not.toHaveProperty('deletedAt');
  });

  it('increases stored seatsAvailable in the database by the added seats', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 12,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 8 });

    expect(response.status).toBe(200);
    const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updated.seatsAvailable).toBe(20);
  });

  it('leaves all other event fields unchanged', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      code: 'EVT200',
      name: 'Tech Conf',
      venue: 'Convention Center',
      category: 'conference',
      startsAt: new Date('2027-07-01T09:00:00.000Z'),
      priceCents: 9900,
      seatsAvailable: 5,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 10 });

    expect(response.status).toBe(200);
    const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updated.code).toBe(event.code);
    expect(updated.name).toBe(event.name);
    expect(updated.venue).toBe(event.venue);
    expect(updated.category).toBe(event.category);
    expect(updated.startsAt).toEqual(event.startsAt);
    expect(updated.priceCents).toBe(event.priceCents);
    expect(updated.deletedAt).toBeNull();
  });

  it('allows a sold-out event to be booked through POST /api/events/:id/book after adding seats', async () => {
    const { token: adminToken } = await createAdminWithToken();
    const { token: userToken } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2500,
      seatsAvailable: 0,
    });

    const addResponse = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 4 });
    expect(addResponse.status).toBe(200);

    const bookResponse = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(bookResponse.status).toBe(201);
    expect(bookResponse.body.tickets).toBe(2);
  });

  test.each<[string, unknown]>([
    ['zero', 0],
    ['negative integer', -1],
    ['decimal', 1.5],
    ['numeric string', '5'],
    ['null', null],
    ['boolean true', true],
    ['empty array', []],
    ['empty object', {}],
  ])(
    'returns 400 VALIDATION_ERROR and leaves seats unchanged when seats is %s',
    async (_label, seats) => {
      const { token } = await createAdminWithToken();
      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        seatsAvailable: 10,
      });

      const response = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');

      const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
      expect(unchanged.seatsAvailable).toBe(10);
    }
  );

  it('returns 400 VALIDATION_ERROR for a missing body', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 VALIDATION_ERROR for an empty body', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 EVENT_NOT_FOUND for an unknown event id', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .post('/api/events/999999/add-seats')
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('returns 404 EVENT_NOT_FOUND for a soft-deleted event', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      deletedAt: new Date('2027-05-01T00:00:00.000Z'),
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  test.each(['abc', '0', '-1'])(
    'returns 400 VALIDATION_ERROR for invalid event id %p',
    async (rawId) => {
      const { token } = await createAdminWithToken();

      const response = await request(app)
        .post(`/api/events/${rawId}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 5 });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    }
  );

  it('returns 400 VALIDATION_ERROR rather than 404 when seats are invalid on an unknown event', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .post('/api/events/999999/add-seats')
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 0 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 409 EVENT_STARTED and leaves seats unchanged for an event that has already started', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-01T11:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(10);
  });

  it('returns 409 EVENT_STARTED when startsAt equals now', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: fixedNow,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EVENT_STARTED');
  });

  it('returns 200 when startsAt is one millisecond after now', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date(fixedNow.getTime() + 1),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(200);
    expect(response.body.seatsAvailable).toBe(15);
  });

  it('returns 400 VALIDATION_ERROR rather than 409 when a started event receives an invalid seat count', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-01T11:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: -2 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 403 FORBIDDEN and leaves seats unchanged for a USER token', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 5 });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(10);
  });

  it('returns 403 FORBIDDEN rather than 400 when a USER token sends an invalid body', async () => {
    const { token } = await createUserWithToken('USER');
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 0 });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  it('returns 401 UNAUTHENTICATED when no token is provided', async () => {
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .send({ seats: 5 });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 401 TOKEN_EXPIRED for an expired token', async () => {
    const { user } = await createAdminWithToken();
    const expiredService = new TokenService(env.jwtSecret, '-1s');
    const expiredToken = expiredService.sign({ userId: user.id, role: 'ADMIN' });
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${expiredToken}`)
      .send({ seats: 5 });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('ignores priceCents, seatsAvailable, and code in the request body', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      code: 'ORIGINAL',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 4000,
      seatsAvailable: 10,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        seats: 5,
        priceCents: 100,
        seatsAvailable: 999,
        code: 'HACKED',
      });

    expect(response.status).toBe(200);
    expect(response.body.code).toBe('ORIGINAL');
    expect(response.body.priceCents).toBe(4000);
    expect(response.body.seatsAvailable).toBe(15);
  });

  it('returns 400 VALIDATION_ERROR and leaves seats unchanged when result exceeds 2147483647', async () => {
    const { token } = await createAdminWithToken();
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      seatsAvailable: MAX_PG_INT32 - 2,
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seats: 3 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(MAX_PG_INT32 - 2);
  });

  it('does not change other events or existing booking totals', async () => {
    const { token: adminToken } = await createAdminWithToken();
    const { user } = await createUserWithToken('USER');
    const targetEvent = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 3000,
      seatsAvailable: 10,
    });
    const otherEvent = await createEventInDb({
      startsAt: new Date('2027-06-20T18:00:00.000Z'),
      priceCents: 4500,
      seatsAvailable: 20,
    });
    const booking = await createBookingInDb({
      userId: user.id,
      eventId: targetEvent.id,
      tickets: 2,
      totalPriceCents: 6000,
    });

    const response = await request(app)
      .post(`/api/events/${targetEvent.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 15 });

    expect(response.status).toBe(200);

    const unchangedOther = await prisma.event.findUniqueOrThrow({ where: { id: otherEvent.id } });
    expect(unchangedOther.seatsAvailable).toBe(20);

    const unchangedBooking = await prisma.booking.findUniqueOrThrow({
      where: { id: booking.id },
    });
    expect(unchangedBooking.totalPriceCents).toBe(6000);
  });
});
