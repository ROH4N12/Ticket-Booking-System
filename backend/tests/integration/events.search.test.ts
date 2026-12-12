import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createUserWithToken } from '../helpers/authHelpers';
import { createEventInDb } from '../helpers/createEventInDb';
import { resetDatabase } from '../helpers/resetDatabase';

describe('GET /api/events/search', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('matches event name ignoring letter case with q', async () => {
    const { token } = await createUserWithToken('USER');
    const rock = await createEventInDb({ code: 'ROCK1', name: 'Summer Rock Festival' });
    await createEventInDb({ code: 'JAZZ1', name: 'Winter Jazz Night' });

    const response = await request(app)
      .get('/api/events/search?q=ROCK')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([rock.id]);
  });

  it('matches event venue with q', async () => {
    const { token } = await createUserWithToken('USER');
    const stadium = await createEventInDb({ code: 'STD1', venue: 'Wembley Arena' });
    await createEventInDb({ code: 'HAL1', venue: 'City Hall' });

    const response = await request(app)
      .get('/api/events/search?q=wembley')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([stadium.id]);
  });

  it('matches part of a word with q', async () => {
    const { token } = await createUserWithToken('USER');
    const symph = await createEventInDb({ code: 'SYM1', name: 'Symphony Orchestra' });
    await createEventInDb({ code: 'CON1', name: 'Tech Meetup' });

    const response = await request(app)
      .get('/api/events/search?q=phon')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([symph.id]);
  });

  it('treats % literally when searching with q', async () => {
    const { token } = await createUserWithToken('USER');
    const literal = await createEventInDb({ code: 'PCT1', name: '100% Live Acoustic' });
    await createEventInDb({ code: 'NO1', name: '100 Live Acoustic' });

    const response = await request(app)
      .get('/api/events/search')
      .query({ q: '100%' })
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([literal.id]);
  });

  it('returns all non-deleted events when q is blank', async () => {
    const { token } = await createUserWithToken('USER');
    const first = await createEventInDb({ code: 'BLK1' });
    const second = await createEventInDb({ code: 'BLK2' });

    const response = await request(app)
      .get('/api/events/search')
      .query({ q: '   ' })
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([
      first.id,
      second.id,
    ]);
  });

  it('filters to the requested category only', async () => {
    const { token } = await createUserWithToken('USER');
    const sports = await createEventInDb({ code: 'SPT1', category: 'sports' });
    await createEventInDb({ code: 'CON1', category: 'concert' });

    const response = await request(app)
      .get('/api/events/search?category=sports')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([sports.id]);
  });

  it('ignores letter case when filtering by category', async () => {
    const { token } = await createUserWithToken('USER');
    const theatre = await createEventInDb({ code: 'THT1', category: 'theatre' });

    const response = await request(app)
      .get('/api/events/search?category=THEATRE')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([theatre.id]);
  });

  it('returns 400 VALIDATION_ERROR for an invalid category', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .get('/api/events/search?category=festival')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('includes an event starting exactly at from', async () => {
    const { token } = await createUserWithToken('USER');
    const exact = await createEventInDb({
      code: 'FRM1',
      startsAt: new Date('2027-07-01T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events/search?from=2027-07-01T10:00:00.000Z')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([exact.id]);
  });

  it('includes an event starting exactly at to', async () => {
    const { token } = await createUserWithToken('USER');
    const exact = await createEventInDb({
      code: 'TO1',
      startsAt: new Date('2027-07-01T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events/search?to=2027-07-01T10:00:00.000Z')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([exact.id]);
  });

  it('excludes an event starting one millisecond before from', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb({
      code: 'BEF1',
      startsAt: new Date('2027-07-01T09:59:59.999Z'),
    });

    const response = await request(app)
      .get('/api/events/search?from=2027-07-01T10:00:00.000Z')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it('excludes an event starting one millisecond after to', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb({
      code: 'AFT1',
      startsAt: new Date('2027-07-01T10:00:00.001Z'),
    });

    const response = await request(app)
      .get('/api/events/search?to=2027-07-01T10:00:00.000Z')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it('filters with from alone without to', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb({ code: 'OLD1', startsAt: new Date('2027-05-01T10:00:00.000Z') });
    const later = await createEventInDb({ code: 'NEW1', startsAt: new Date('2027-08-01T10:00:00.000Z') });

    const response = await request(app)
      .get('/api/events/search?from=2027-06-01T00:00:00.000Z')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([later.id]);
  });

  it('filters with to alone without from', async () => {
    const { token } = await createUserWithToken('USER');
    const earlier = await createEventInDb({ code: 'OLD1', startsAt: new Date('2027-05-01T10:00:00.000Z') });
    await createEventInDb({ code: 'NEW1', startsAt: new Date('2027-08-01T10:00:00.000Z') });

    const response = await request(app)
      .get('/api/events/search?to=2027-06-01T00:00:00.000Z')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([earlier.id]);
  });

  it('includes events priced at minPrice and handles price 0 when minPrice is 0', async () => {
    const { token } = await createUserWithToken('USER');
    const freeEvent = await createEventInDb({ code: 'FREE1', priceCents: 0 });
    const paidEvent = await createEventInDb({ code: 'PAID1', priceCents: 1500 });

    const zeroRes = await request(app)
      .get('/api/events/search?minPrice=0')
      .set('Authorization', `Bearer ${token}`);
    expect(zeroRes.status).toBe(200);
    expect(zeroRes.body.events.map((e: { id: number }) => e.id)).toEqual([
      freeEvent.id,
      paidEvent.id,
    ]);

    const exactRes = await request(app)
      .get('/api/events/search?minPrice=1500')
      .set('Authorization', `Bearer ${token}`);
    expect(exactRes.status).toBe(200);
    expect(exactRes.body.events.map((e: { id: number }) => e.id)).toEqual([paidEvent.id]);
  });

  it('includes an event priced exactly at maxPrice', async () => {
    const { token } = await createUserWithToken('USER');
    const exact = await createEventInDb({ code: 'MAX1', priceCents: 3000 });
    await createEventInDb({ code: 'OVER1', priceCents: 3001 });

    const response = await request(app)
      .get('/api/events/search?maxPrice=3000')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([exact.id]);
  });

  it('returns only events within minPrice and maxPrice range', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb({ code: 'LOW1', priceCents: 999 });
    const inside = await createEventInDb({ code: 'MID1', priceCents: 2000 });
    await createEventInDb({ code: 'HIGH1', priceCents: 5001 });

    const response = await request(app)
      .get('/api/events/search?minPrice=1000&maxPrice=5000')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([inside.id]);
  });

  it('combines q, category, date range, and price range with AND', async () => {
    const { token } = await createUserWithToken('USER');
    const match = await createEventInDb({
      code: 'MATCH1',
      name: 'Indie Rock Night',
      category: 'concert',
      startsAt: new Date('2027-07-15T20:00:00.000Z'),
      priceCents: 2500,
    });
    await createEventInDb({
      code: 'MISS1',
      name: 'Indie Rock Night',
      category: 'conference',
      startsAt: new Date('2027-07-15T20:00:00.000Z'),
      priceCents: 2500,
    });
    await createEventInDb({
      code: 'MISS2',
      name: 'Indie Rock Night',
      category: 'concert',
      startsAt: new Date('2027-09-15T20:00:00.000Z'),
      priceCents: 2500,
    });

    const response = await request(app)
      .get('/api/events/search')
      .query({
        q: 'rock',
        category: 'concert',
        from: '2027-07-01T00:00:00.000Z',
        to: '2027-07-31T23:59:59.000Z',
        minPrice: '1000',
        maxPrice: '3000',
      })
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([match.id]);
  });

  it('returns 200 and { events: [] } when no events match', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb({ code: 'EVT1', name: 'Jazz Night' });

    const response = await request(app)
      .get('/api/events/search?q=nonexistent')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ events: [] });
  });

  it('excludes soft-deleted events', async () => {
    const { token } = await createUserWithToken('USER');
    const active = await createEventInDb({ code: 'ACT1', name: 'Rock Live' });
    await createEventInDb({
      code: 'DEL1',
      name: 'Rock Deleted',
      deletedAt: new Date('2026-12-11T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events/search?q=rock')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([active.id]);
  });

  it('includes events that have already started', async () => {
    const { token } = await createUserWithToken('USER');
    const started = await createEventInDb({
      code: 'PAST1',
      name: 'Past Rock Show',
      startsAt: new Date('2020-01-15T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events/search?q=rock')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([started.id]);
  });

  it('sorts results by startsAt ascending then id ascending', async () => {
    const { token } = await createUserWithToken('USER');
    const later = await createEventInDb({
      code: 'SRT3',
      startsAt: new Date('2027-08-01T10:00:00.000Z'),
    });
    const sameA = await createEventInDb({
      code: 'SRT1',
      startsAt: new Date('2027-07-01T10:00:00.000Z'),
    });
    const sameB = await createEventInDb({
      code: 'SRT2',
      startsAt: new Date('2027-07-01T10:00:00.000Z'),
    });

    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((e: { id: number }) => e.id)).toEqual([
      sameA.id,
      sameB.id,
      later.id,
    ]);
  });

  it('ignores unknown query parameters and returns 200', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb({ code: 'UNK1' });

    const response = await request(app)
      .get('/api/events/search?foo=bar')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  test.each<[string, string]>([
    ['invalid date', 'from=2027-06-15'],
    ['invalid price', 'minPrice=abc'],
    ['minPrice above maxPrice', 'minPrice=5000&maxPrice=1000'],
    ['from after to', 'from=2027-07-02T00:00:00.000Z&to=2027-07-01T00:00:00.000Z'],
    ['repeated parameter', 'q=rock&q=jazz'],
  ])('returns 400 VALIDATION_ERROR for %s', async (_label, queryString) => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .get(`/api/events/search?${queryString}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('does not treat /api/events/search as an event id', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  it('returns 401 UNAUTHENTICATED when no token is provided', async () => {
    const response = await request(app).get('/api/events/search');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns 200 for a USER token', async () => {
    const { token } = await createUserWithToken('USER');

    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  it('never includes deletedAt on any event in the response', async () => {
    const { token } = await createUserWithToken('USER');
    await createEventInDb({ code: 'NODEL1' });

    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.events[0]).not.toHaveProperty('deletedAt');
  });
});
