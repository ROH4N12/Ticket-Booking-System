import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/config/prisma';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { createEventInDb } from '../helpers/createEventInDb';
import { resetDatabase } from '../helpers/resetDatabase';

describe('GET /api/events', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns 200 with { events: [...] } for a USER token', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb();

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.events)).toBe(true);
    expect(response.body.events).toHaveLength(1);
  });

  it('returns 200 for an ADMIN token', async () => {
    const { token } = await createAdminWithToken();
    await createEventInDb();

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  it('returns { events: [] } when the database has no events', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ events: [] });
  });

  it('returns all expected public fields with startsAt as an ISO UTC string', async () => {
    const { token } = await createUserWithToken('USER');
    const created = await createEventInDb({
      code: 'EVT500',
      name: 'Tech Summit',
      venue: 'Convention Center',
      category: 'conference',
      startsAt: new Date('2027-08-10T14:30:00.000Z'),
      priceCents: 7500,
      seatsAvailable: 250,
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events[0]).toEqual({
      id: created.id,
      code: 'EVT500',
      name: 'Tech Summit',
      venue: 'Convention Center',
      category: 'conference',
      startsAt: '2027-08-10T14:30:00.000Z',
      priceCents: 7500,
      seatsAvailable: 250,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it('never includes deletedAt on any event in the response', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb();

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events[0]).not.toHaveProperty('deletedAt');
  });

  it('sorts events by startsAt ascending', async () => {
    const { token } = await createUserWithToken('USER');
    const later = await createEventInDb({
      code: 'LATER1',
      startsAt: new Date('2027-09-01T10:00:00.000Z'),
    });
    const earlier = await createEventInDb({
      code: 'EARLY1',
      startsAt: new Date('2027-07-01T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([
      earlier.id,
      later.id,
    ]);
  });

  it('orders events with the same startsAt by id ascending', async () => {
    const { token } = await createUserWithToken('USER');
    const sameStart = new Date('2027-08-15T12:00:00.000Z');
    const first = await createEventInDb({ code: 'SAME1', startsAt: sameStart });
    const second = await createEventInDb({ code: 'SAME2', startsAt: sameStart });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([
      first.id,
      second.id,
    ]);
  });

  it('excludes soft-deleted events', async () => {
    const { token } = await createUserWithToken('USER');
    const active = await createEventInDb({ code: 'ACTIVE1' });
    await createEventInDb({
      code: 'DELETED1',
      deletedAt: new Date('2026-12-11T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([active.id]);
  });

  it('includes events that have already started', async () => {
    const { token } = await createUserWithToken('USER');
    const started = await createEventInDb({
      code: 'PAST01',
      startsAt: new Date('2020-01-15T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([started.id]);
  });

  it('includes sold-out events with seatsAvailable 0', async () => {
    const { token } = await createUserWithToken('USER');
    const soldOut = await createEventInDb({
      code: 'SOLDOUT1',
      seatsAvailable: 0,
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([soldOut.id]);
    expect(response.body.events[0].seatsAvailable).toBe(0);
  });

  it('returns 401 UNAUTHENTICATED when no token is provided', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 401 TOKEN_EXPIRED for an expired token', async () => {
    const expiredToken = jwt.sign({ sub: '1', role: 'USER' }, env.jwtSecret, {
      expiresIn: -10,
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('TOKEN_EXPIRED');
  });
});
