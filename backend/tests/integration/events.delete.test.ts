import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { resetDatabase } from '../helpers/resetDatabase';

describe('DELETE /api/events/:id', () => {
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

  async function createSampleEvent(token: string) {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validBody);
    return res.body as { id: number; code: string };
  }

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('allows an admin to soft-delete an event and returns 204 with empty body', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
  });

  it('keeps the deleted event row in the database with deletedAt set', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    const saved = await prisma.event.findUnique({ where: { id: event.id } });
    expect(saved).not.toBeNull();
    expect(saved?.deletedAt).not.toBeNull();
  });

  it('returns 404 EVENT_NOT_FOUND when deleting the same event twice', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    const secondRes = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(secondRes.status).toBe(404);
    expect(secondRes.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('returns 404 EVENT_NOT_FOUND for an unknown id', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .delete('/api/events/99999')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('returns 400 VALIDATION_ERROR for a non-integer id', async () => {
    const { token } = await createAdminWithToken();

    const response = await request(app)
      .delete('/api/events/not-a-number')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 EVENT_NOT_FOUND when calling PUT on a deleted event', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    const putRes = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Should Fail' });

    expect(putRes.status).toBe(404);
    expect(putRes.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('returns 409 DUPLICATE_EVENT_CODE when creating an event with a deleted event code', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validBody);

    expect(createRes.status).toBe(409);
    expect(createRes.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });

  it('returns 401 UNAUTHENTICATED without a token and does not delete the event', async () => {
    const { token } = await createAdminWithToken();
    const event = await createSampleEvent(token);

    const response = await request(app).delete(`/api/events/${event.id}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');

    const saved = await prisma.event.findUnique({ where: { id: event.id } });
    expect(saved?.deletedAt).toBeNull();
  });

  it('returns 403 FORBIDDEN for a USER token and does not delete the event', async () => {
    const admin = await createAdminWithToken();
    const regularUser = await createUserWithToken('USER');
    const event = await createSampleEvent(admin.token);

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${regularUser.token}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');

    const saved = await prisma.event.findUnique({ where: { id: event.id } });
    expect(saved?.deletedAt).toBeNull();
  });
});
