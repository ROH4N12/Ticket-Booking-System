import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { resetDatabase } from '../helpers/resetDatabase';

describe('POST /api/events', () => {
  const app = createApp();

  const validBody = {
    code: 'EVT100',
    name: 'Summer Rock Concert',
    venue: 'National Stadium',
    category: 'concert',
    startsAt: '2027-06-15T18:00:00.000Z',
    priceCents: 2500,
    seatsAvailable: 100,
  };

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('allows an admin to create an event and returns 201 without deletedAt', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validBody);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(Number),
      code: 'EVT100',
      name: 'Summer Rock Concert',
      venue: 'National Stadium',
      category: 'concert',
      startsAt: '2027-06-15T18:00:00.000Z',
      priceCents: 2500,
      seatsAvailable: 100,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    expect(response.body).not.toHaveProperty('deletedAt');
  });

  it('returns 401 UNAUTHENTICATED when no token is provided', async () => {
    const response = await request(app).post('/api/events').send(validBody);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 403 FORBIDDEN for a USER token and creates no row', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validBody);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
    await expect(prisma.event.count()).resolves.toBe(0);
  });

  it('returns 409 DUPLICATE_EVENT_CODE for duplicate code even when case differs', async () => {
    const { token } = await createAdminWithToken();

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validBody);

    const duplicateRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validBody, code: 'evt100' });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    await expect(prisma.event.count()).resolves.toBe(1);
  });

  it('returns 400 VALIDATION_ERROR for an invalid body and creates no row', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validBody, priceCents: -10 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    await expect(prisma.event.count()).resolves.toBe(0);
  });

  it('returns 400 VALIDATION_ERROR for an empty body', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('ignores id and deletedAt in the request body', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validBody,
        id: 9999,
        deletedAt: '2026-01-01T00:00:00.000Z',
      });

    expect(response.status).toBe(201);
    expect(response.body.id).not.toBe(9999);
    expect(response.body).not.toHaveProperty('deletedAt');

    const saved = await prisma.event.findUnique({ where: { id: response.body.id } });
    expect(saved?.deletedAt).toBeNull();
  });

  it('handles two simultaneous requests with the same code as one 201, one 409, and one row', async () => {
    const { token } = await createAdminWithToken();

    const [first, second] = await Promise.all([
      request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(validBody),
      request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send(validBody),
    ]);

    const statuses = [first.status, second.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);
    await expect(prisma.event.count()).resolves.toBe(1);
  });
});
