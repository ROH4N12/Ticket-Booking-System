import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { resetDatabase } from '../helpers/resetDatabase';

describe('PUT /api/events/:id', () => {
  const app = createApp();

  async function createSampleEvent(
    token: string,
    overrides: Record<string, unknown> = {}
  ) {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'EVT100',
        name: 'Summer Rock Concert',
        venue: 'National Stadium',
        category: 'concert',
        startsAt: '2027-06-15T18:00:00.000Z',
        priceCents: 2500,
        seatsAvailable: 100,
        ...overrides,
      });
    return res.body as {
      id: number;
      code: string;
      name: string;
      venue: string;
      category: string;
      startsAt: string;
      priceCents: number;
      seatsAvailable: number;
    };
  }

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('allows an admin to update an event and returns 200', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'evt101',
        name: 'Autumn Jazz Night',
        venue: 'City Hall',
        category: 'CONFERENCE',
        startsAt: '2027-09-20T19:00:00.000Z',
        priceCents: 4000,
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: event.id,
      code: 'EVT101',
      name: 'Autumn Jazz Night',
      venue: 'City Hall',
      category: 'conference',
      startsAt: '2027-09-20T19:00:00.000Z',
      priceCents: 4000,
      seatsAvailable: 100,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    expect(response.body).not.toHaveProperty('deletedAt');
  });

  it('updates only the fields sent in a partial body', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ priceCents: 3200 });

    expect(response.status).toBe(200);
    expect(response.body.priceCents).toBe(3200);
    expect(response.body.name).toBe('Summer Rock Concert');
    expect(response.body.venue).toBe('National Stadium');
    expect(response.body.code).toBe('EVT100');
  });

  it('returns 200 when sending the event own code', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token, { code: 'EVT100' });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ code: 'evt100', name: 'Updated Name' });

    expect(response.status).toBe(200);
    expect(response.body.code).toBe('EVT100');
    expect(response.body.name).toBe('Updated Name');
  });

  it('returns 409 DUPLICATE_EVENT_CODE for another event code and leaves original unchanged', async () => {
    const { token } = await createAdminWithToken();
    const first = await createSampleEvent(token, { code: 'EVT100', name: 'First Event' });
    await createSampleEvent(token, { code: 'EVT200', name: 'Second Event' });

    const response = await request(app)
      .put(`/api/events/${first.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ code: 'evt200', name: 'Attempted Change' });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('DUPLICATE_EVENT_CODE');

    const saved = await prisma.event.findUnique({ where: { id: first.id } });
    expect(saved?.code).toBe('EVT100');
    expect(saved?.name).toBe('First Event');
  });

  it('returns 404 EVENT_NOT_FOUND for an unknown id', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .put('/api/events/99999')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Missing Event' });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('returns 400 VALIDATION_ERROR for a non-integer id', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .put('/api/events/not-a-number')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Invalid ID' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 VALIDATION_ERROR when seatsAvailable is in body and leaves row unchanged', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token, { seatsAvailable: 50 });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ seatsAvailable: 200 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');

    const saved = await prisma.event.findUnique({ where: { id: event.id } });
    expect(saved?.seatsAvailable).toBe(50);
  });

  it('returns 401 UNAUTHENTICATED when no token is provided and leaves row unchanged', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token, { name: 'Original Name' });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .send({ name: 'Unauthorized Change' });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');

    const saved = await prisma.event.findUnique({ where: { id: event.id } });
    expect(saved?.name).toBe('Original Name');
  });

  it('returns 403 FORBIDDEN for a USER token and leaves row unchanged', async () => {
    const admin = await createAdminWithToken();
    const regularUser = await createUserWithToken('USER');
    const event = await createSampleEvent(admin.token, { name: 'Original Name' });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${regularUser.token}`)
      .send({ name: 'Forbidden Change' });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');

    const saved = await prisma.event.findUnique({ where: { id: event.id } });
    expect(saved?.name).toBe('Original Name');
  });
});
