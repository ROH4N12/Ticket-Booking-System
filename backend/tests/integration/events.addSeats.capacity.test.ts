import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/prisma';
import { createAdminWithToken, createUserWithToken } from '../helpers/authHelpers';
import { createEventInDb } from '../helpers/createEventInDb';
import { FakeClock } from '../helpers/fakeClock';
import { resetDatabase } from '../helpers/resetDatabase';

jest.setTimeout(30_000);

const MAX_PG_INT32 = 2_147_483_647;

describe('POST /api/events/:id/add-seats capacity invariant', () => {
  const clock = new FakeClock('2027-06-01T12:00:00.000Z');
  const app = createApp({ clock });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('rejects add-seats that ignores outstanding confirmed bookings and preserves cancellation', async () => {
    const { token: adminToken } = await createAdminWithToken();
    const { token: userToken } = await createUserWithToken('USER');

    // 1. Create an upcoming event with 100 available seats
    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1000,
      seatsAvailable: 100,
    });

    // 2. Book 10 tickets using a valid customer
    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 10 });
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.id as number;

    // 3. Attempt to add seats that would push seatsAvailable to MAX_PG_INT32
    const addRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: MAX_PG_INT32 - 90 });

    // 4. Verify rejected with clear domain validation error
    expect(addRes.status).toBe(400);
    expect(addRes.body.error.code).toBe('VALIDATION_ERROR');

    // 5. Verify available seats remain unchanged (90)
    const unchangedEvent = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchangedEvent.seatsAvailable).toBe(90);

    // 6. Verify existing booking remains CONFIRMED
    const existingBooking = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
    expect(existingBooking.status).toBe('CONFIRMED');

    // 7. Verify cancellation succeeds and restores all tickets
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('CANCELLED');

    const restoredEvent = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(restoredEvent.seatsAvailable).toBe(100);
  });

  it('allows adding seats up to the exact valid total capacity and allows subsequent cancellation', async () => {
    const { token: adminToken } = await createAdminWithToken();
    const { token: userToken } = await createUserWithToken('USER');

    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1000,
      seatsAvailable: 100,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 10 });
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.id as number;

    // Available = 90, Confirmed = 10 -> max seats to add = MAX_PG_INT32 - 100
    const addRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: MAX_PG_INT32 - 100 });

    expect(addRes.status).toBe(200);
    expect(addRes.body.seatsAvailable).toBe(MAX_PG_INT32 - 10);

    // Cancellation after maximum-capacity addition must succeed without overflow
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('CANCELLED');

    const finalEvent = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(finalEvent.seatsAvailable).toBe(MAX_PG_INT32);
  });

  it('rejects adding seats when total capacity is exceeded by one seat', async () => {
    const { token: adminToken } = await createAdminWithToken();
    const { token: userToken } = await createUserWithToken('USER');

    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1000,
      seatsAvailable: 100,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 10 });
    expect(bookRes.status).toBe(201);

    const addRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: MAX_PG_INT32 - 99 });

    expect(addRes.status).toBe(400);
    expect(addRes.body.error.code).toBe('VALIDATION_ERROR');

    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(unchanged.seatsAvailable).toBe(90);
  });

  it('accounts for multiple outstanding confirmed bookings', async () => {
    const { token: adminToken } = await createAdminWithToken();
    const { token: user1Token } = await createUserWithToken('USER');
    const { token: user2Token } = await createUserWithToken('USER');

    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1000,
      seatsAvailable: 100,
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 12 });
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ tickets: 18 });
    // Available = 70, Confirmed = 30

    const overRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: MAX_PG_INT32 - 99 });
    expect(overRes.status).toBe(400);
    expect(overRes.body.error.code).toBe('VALIDATION_ERROR');

    const exactRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: MAX_PG_INT32 - 100 });
    expect(exactRes.status).toBe(200);
    expect(exactRes.body.seatsAvailable).toBe(MAX_PG_INT32 - 30);
  });

  it('does not count previously cancelled bookings toward confirmed ticket capacity', async () => {
    const { token: adminToken } = await createAdminWithToken();
    const { token: userToken } = await createUserWithToken('USER');

    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1000,
      seatsAvailable: 100,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 25 });
    expect(bookRes.status).toBe(201);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.status).toBe(200);

    // Available = 100, Confirmed = 0 -> adding MAX_PG_INT32 - 100 must succeed
    const addRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: MAX_PG_INT32 - 100 });
    expect(addRes.status).toBe(200);
    expect(addRes.body.seatsAvailable).toBe(MAX_PG_INT32);
  });

  it('allows adding up to MAX_PG_INT32 for events without bookings', async () => {
    const { token: adminToken } = await createAdminWithToken();

    const event = await createEventInDb({
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 1000,
      seatsAvailable: 50,
    });

    const addRes = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: MAX_PG_INT32 - 50 });

    expect(addRes.status).toBe(200);
    expect(addRes.body.seatsAvailable).toBe(MAX_PG_INT32);
  });

  test.each([1, 2, 3])(
    'round %i: preserves capacity invariant under concurrent add-seats requests near MAX_PG_INT32',
    async () => {
      const { token: adminToken } = await createAdminWithToken();
      const { token: userToken } = await createUserWithToken('USER');

      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        priceCents: 1000,
        seatsAvailable: MAX_PG_INT32 - 20,
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 10 });
      expect(bookRes.status).toBe(201);
      // Available = MAX - 30, Confirmed = 10 -> headroom = 20

      const responses = await Promise.all(
        Array.from({ length: 5 }, () =>
          request(app)
            .post(`/api/events/${event.id}/add-seats`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ seats: 10 })
        )
      );

      expect(responses.some((r) => r.status >= 500)).toBe(false);
      const successes = responses.filter((r) => r.status === 200);
      const failures = responses.filter(
        (r) => r.status === 400 && r.body?.error?.code === 'VALIDATION_ERROR'
      );
      expect(successes).toHaveLength(2);
      expect(failures).toHaveLength(3);

      const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
      expect(updated.seatsAvailable).toBe(MAX_PG_INT32 - 10);
    }
  );

  test.each([1, 2, 3])(
    'round %i: preserves capacity invariant and allows cancellation under concurrent add-seats and cancel requests',
    async () => {
      const { token: adminToken } = await createAdminWithToken();
      const { token: userToken } = await createUserWithToken('USER');

      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        priceCents: 1000,
        seatsAvailable: MAX_PG_INT32 - 10,
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 10 });
      expect(bookRes.status).toBe(201);
      const bookingId = bookRes.body.id as number;
      // Available = MAX - 20, Confirmed = 10 -> headroom = 10

      const addRequests = Array.from({ length: 4 }, () =>
        request(app)
          .post(`/api/events/${event.id}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ seats: 10 })
      );
      const cancelRequest = request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      const [cancelRes, ...addResponses] = await Promise.all([cancelRequest, ...addRequests]);

      expect(cancelRes.status).toBe(200);
      expect(addResponses.some((r) => r.status >= 500)).toBe(false);
      expect(addResponses.filter((r) => r.status === 200)).toHaveLength(1);
      expect(
        addResponses.filter(
          (r) => r.status === 400 && r.body?.error?.code === 'VALIDATION_ERROR'
        )
      ).toHaveLength(3);

      const updated = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
      expect(updated.seatsAvailable).toBe(MAX_PG_INT32);
    }
  );

  test.each([1, 2, 3])(
    'round %i: preserves capacity invariant under concurrent booking and add-seats requests near MAX_PG_INT32',
    async () => {
      const { token: adminToken } = await createAdminWithToken();
      const users = await Promise.all([
        createUserWithToken('USER'),
        createUserWithToken('USER'),
        createUserWithToken('USER'),
      ]);

      const event = await createEventInDb({
        startsAt: new Date('2027-06-15T18:00:00.000Z'),
        priceCents: 1000,
        seatsAvailable: MAX_PG_INT32 - 15,
      });
      // Headroom = 15

      const addRequests = Array.from({ length: 4 }, () =>
        request(app)
          .post(`/api/events/${event.id}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ seats: 10 })
      );
      const bookRequests = Array.from({ length: 6 }, (_v, idx) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${users[idx % users.length].token}`)
          .send({ tickets: 5 })
      );

      const [addResponses, bookResponses] = await Promise.all([
        Promise.all(addRequests),
        Promise.all(bookRequests),
      ]);

      expect(addResponses.some((r) => r.status >= 500)).toBe(false);
      expect(bookResponses.some((r) => r.status >= 500)).toBe(false);
      expect(
        addResponses.every(
          (r) => r.status === 200 || (r.status === 400 && r.body?.error?.code === 'VALIDATION_ERROR')
        )
      ).toBe(true);
      expect(
        bookResponses.every(
          (r) => r.status === 201 || (r.status === 409 && r.body?.error?.code === 'INSUFFICIENT_SEATS')
        )
      ).toBe(true);

      const updatedEvent = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
      const confirmed = await prisma.booking.aggregate({
        where: { eventId: event.id, status: 'CONFIRMED' },
        _sum: { tickets: true },
      });
      const totalCapacity = BigInt(updatedEvent.seatsAvailable) + BigInt(confirmed._sum.tickets ?? 0);
      expect(totalCapacity <= BigInt(MAX_PG_INT32)).toBe(true);
    }
  );
});
