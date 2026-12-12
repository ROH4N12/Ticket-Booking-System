import { describe, expect, it, test, vi } from 'vitest';
import { ApiError, createApi, friendlyMessage } from './client';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('API client', () => {
  it('sends Authorization Bearer header when getToken returns a token', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ events: [] }));
    const api = createApi({
      getToken: () => 'jwt-token-123',
      fetchImpl,
    });

    await api.listEvents();

    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(headers.get('Authorization')).toBe('Bearer jwt-token-123');
  });

  it('omits Authorization header when getToken returns null', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ events: [] }));
    const api = createApi({
      getToken: () => null,
      fetchImpl,
    });

    await api.listEvents();

    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(headers.get('Authorization')).toBeNull();
  });

  it('sends JSON body with Content-Type application/json', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse(
        {
          id: 1,
          eventId: 10,
          tickets: 2,
          totalPriceCents: 5000,
          status: 'CONFIRMED',
          bookedAt: '2027-06-01T12:00:00.000Z',
          event: {
            id: 10,
            code: 'EVT1',
            name: 'Concert',
            venue: 'Hall',
            category: 'concert',
            startsAt: '2027-06-15T18:00:00.000Z',
          },
        },
        201
      )
    );
    const api = createApi({ getToken: () => 'tok', fetchImpl });

    await api.bookTickets(10, 2);

    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(init.body).toBe(JSON.stringify({ tickets: 2 }));
  });

  it('returns parsed body on 2xx JSON response and undefined on 204', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ events: [] }, 200))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const api = createApi({ getToken: () => 'tok', fetchImpl });

    const listResult = await api.listEvents();
    const deleteResult = await api.deleteEvent(5);

    expect(listResult).toEqual({ events: [] });
    expect(deleteResult).toBeUndefined();
  });

  it('throws ApiError with status, code, and message from { error } JSON response', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse(
        { error: { code: 'EVENT_NOT_FOUND', message: 'Event not found' } },
        404
      )
    );
    const api = createApi({ getToken: () => 'tok', fetchImpl });

    await expect(api.deleteEvent(999)).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      code: 'EVENT_NOT_FOUND',
      message: 'Event not found',
    });
  });

  it('throws ApiError with code UNKNOWN_ERROR when non-2xx response has no JSON body', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response('Bad Gateway', { status: 502 }));
    const api = createApi({ getToken: () => 'tok', fetchImpl });

    await expect(api.listEvents()).rejects.toMatchObject({
      status: 502,
      code: 'UNKNOWN_ERROR',
    });
  });

  it('throws ApiError with status 0 and code NETWORK_ERROR when fetch rejects', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const api = createApi({ getToken: () => 'tok', fetchImpl });

    await expect(api.listEvents()).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  test.each(['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'INVALID_TOKEN'])(
    'calls onUnauthorized once and throws ApiError for 401 %s',
    async (code) => {
      const onUnauthorized = vi.fn();
      const fetchImpl = vi.fn().mockResolvedValue(
        jsonResponse({ error: { code, message: 'Auth failed' } }, 401)
      );
      const api = createApi({
        getToken: () => 'tok',
        onUnauthorized,
        fetchImpl,
      });

      await expect(api.listEvents()).rejects.toThrow(ApiError);
      expect(onUnauthorized).toHaveBeenCalledTimes(1);
    }
  );

  it('does not call onUnauthorized for 401 INVALID_CREDENTIALS', async () => {
    const onUnauthorized = vi.fn();
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse(
        { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } },
        401
      )
    );
    const api = createApi({
      getToken: () => null,
      onUnauthorized,
      fetchImpl,
    });

    await expect(
      api.login({ email: 'a@b.com', password: 'wrong' })
    ).rejects.toThrow(ApiError);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  test.each([
    [403, 'FORBIDDEN'],
    [409, 'INSUFFICIENT_SEATS'],
  ])('does not call onUnauthorized for %i %s', async (status, code) => {
    const onUnauthorized = vi.fn();
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({ error: { code, message: 'Denied' } }, status)
    );
    const api = createApi({
      getToken: () => 'tok',
      onUnauthorized,
      fetchImpl,
    });

    await expect(api.bookTickets(1, 2)).rejects.toThrow(ApiError);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('login POSTs /api/auth/login without Authorization header', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({
        token: 'jwt',
        user: { id: 1, name: 'Ada', email: 'ada@example.com', role: 'USER' },
      })
    );
    const api = createApi({ getToken: () => 'existing-tok', fetchImpl });

    await api.login({ email: 'ada@example.com', password: 'password123' });

    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/auth/login');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(
      JSON.stringify({ email: 'ada@example.com', password: 'password123' })
    );
    expect(new Headers(init.headers).get('Authorization')).toBeNull();
  });

  it('register POSTs /api/auth/register without Authorization header', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse(
        { id: 1, name: 'Ada', email: 'ada@example.com', role: 'USER' },
        201
      )
    );
    const api = createApi({ getToken: () => 'existing-tok', fetchImpl });

    await api.register({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'password123',
    });

    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/auth/register');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(
      JSON.stringify({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'password123',
      })
    );
    expect(new Headers(init.headers).get('Authorization')).toBeNull();
  });

  it('listEvents GETs /api/events', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ events: [] }));
    const api = createApi({ getToken: () => 'tok', fetchImpl });

    await api.listEvents();

    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/events');
    expect(init.method).toBe('GET');
  });

  it('searchEvents GETs /api/events/search with URL-encoded provided params and omits blank q', async () => {
    const fetchImpl = vi
      .fn()
      .mockImplementation(() => Promise.resolve(jsonResponse({ events: [] })));
    const api = createApi({ getToken: () => 'tok', fetchImpl });

    await api.searchEvents({
      q: 'rock & roll',
      category: 'concert',
      from: '2027-06-01T00:00:00.000Z',
      to: '2027-06-30T23:59:59.999Z',
      minPrice: 1000,
      maxPrice: 5000,
    });

    const [url1] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url1).toBe(
      '/api/events/search?q=rock+%26+roll&category=concert&from=2027-06-01T00%3A00%3A00.000Z&to=2027-06-30T23%3A59%3A59.999Z&minPrice=1000&maxPrice=5000'
    );

    await api.searchEvents({ q: '   ' });
    const [url2] = fetchImpl.mock.calls[1] as [string, RequestInit];
    expect(url2).toBe('/api/events/search');
  });

  it('createEvent, updateEvent, deleteEvent, and addSeats call their event endpoints', async () => {
    const sampleEvent = {
      id: 7,
      code: 'EVT7',
      name: 'Jazz Night',
      venue: 'Blue Note',
      category: 'concert',
      startsAt: '2027-06-15T18:00:00.000Z',
      priceCents: 3000,
      seatsAvailable: 40,
    };
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(sampleEvent, 201))
      .mockResolvedValueOnce(jsonResponse(sampleEvent, 200))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(jsonResponse(sampleEvent, 200));
    const api = createApi({ getToken: () => 'admin-tok', fetchImpl });

    await api.createEvent({
      code: 'EVT7',
      name: 'Jazz Night',
      venue: 'Blue Note',
      category: 'concert',
      startsAt: '2027-06-15T18:00:00.000Z',
      priceCents: 3000,
      seatsAvailable: 40,
    });
    await api.updateEvent(7, { name: 'Jazz Gala' });
    await api.deleteEvent(7);
    await api.addSeats(7, 15);

    expect(fetchImpl.mock.calls[0][0]).toBe('/api/events');
    expect((fetchImpl.mock.calls[0][1] as RequestInit).method).toBe('POST');

    expect(fetchImpl.mock.calls[1][0]).toBe('/api/events/7');
    expect((fetchImpl.mock.calls[1][1] as RequestInit).method).toBe('PUT');
    expect((fetchImpl.mock.calls[1][1] as RequestInit).body).toBe(
      JSON.stringify({ name: 'Jazz Gala' })
    );

    expect(fetchImpl.mock.calls[2][0]).toBe('/api/events/7');
    expect((fetchImpl.mock.calls[2][1] as RequestInit).method).toBe('DELETE');

    expect(fetchImpl.mock.calls[3][0]).toBe('/api/events/7/add-seats');
    expect((fetchImpl.mock.calls[3][1] as RequestInit).method).toBe('POST');
    expect((fetchImpl.mock.calls[3][1] as RequestInit).body).toBe(
      JSON.stringify({ seats: 15 })
    );
  });

  it('bookTickets, cancelBooking, and myBookings call their booking endpoints', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ id: 1 }, 201))
      .mockResolvedValueOnce(jsonResponse({ id: 1 }, 200))
      .mockResolvedValueOnce(jsonResponse({ bookings: [] }, 200));
    const api = createApi({ getToken: () => 'user-tok', fetchImpl });

    await api.bookTickets(3, 4);
    await api.cancelBooking(9);
    await api.myBookings();

    expect(fetchImpl.mock.calls[0][0]).toBe('/api/events/3/book');
    expect((fetchImpl.mock.calls[0][1] as RequestInit).method).toBe('POST');
    expect((fetchImpl.mock.calls[0][1] as RequestInit).body).toBe(
      JSON.stringify({ tickets: 4 })
    );

    expect(fetchImpl.mock.calls[1][0]).toBe('/api/bookings/9/cancel');
    expect((fetchImpl.mock.calls[1][1] as RequestInit).method).toBe('POST');

    expect(fetchImpl.mock.calls[2][0]).toBe('/api/bookings/me');
    expect((fetchImpl.mock.calls[2][1] as RequestInit).method).toBe('GET');
  });

  test.each([
    'EMAIL_ALREADY_REGISTERED',
    'INVALID_CREDENTIALS',
    'UNAUTHENTICATED',
    'TOKEN_EXPIRED',
    'INVALID_TOKEN',
    'FORBIDDEN',
    'DUPLICATE_EVENT_CODE',
    'EVENT_NOT_FOUND',
    'EVENT_STARTED',
    'INSUFFICIENT_SEATS',
    'BOOKING_NOT_FOUND',
    'BOOKING_ALREADY_CANCELLED',
    'NETWORK_ERROR',
  ])('friendlyMessage returns a user-facing sentence for %s', (code) => {
    const err = new ApiError(400, code, 'Raw server text');
    const msg = friendlyMessage(err);
    expect(msg.length).toBeGreaterThan(0);
    expect(msg).not.toBe('Something went wrong. Try again.');
  });

  it('friendlyMessage returns the server message for VALIDATION_ERROR', () => {
    const err = new ApiError(400, 'VALIDATION_ERROR', 'tickets must be at least 1');
    expect(friendlyMessage(err)).toBe('tickets must be at least 1');
  });

  it('friendlyMessage falls back for unknown codes and non-ApiError values', () => {
    expect(friendlyMessage(new ApiError(500, 'SOME_UNKNOWN_CODE', 'oops'))).toBe(
      'Something went wrong. Try again.'
    );
    expect(friendlyMessage(new Error('boom'))).toBe(
      'Something went wrong. Try again.'
    );
    expect(friendlyMessage('string error')).toBe(
      'Something went wrong. Try again.'
    );
  });
});
