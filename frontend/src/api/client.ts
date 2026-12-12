import type {
  BookingDto,
  CreateEventInput,
  EventDto,
  EventSearchParams,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UpdateEventInput,
  User,
} from './types';

const UNAUTHORIZED_SESSION_CODES = new Set([
  'UNAUTHENTICATED',
  'TOKEN_EXPIRED',
  'INVALID_TOKEN',
]);

/** Structured HTTP/network error thrown by the API client. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface CreateApiOptions {
  baseUrl?: string;
  getToken: () => string | null;
  onUnauthorized?: () => void;
  fetchImpl?: typeof fetch;
}

/** Create a typed API client bound to token retrieval and 401 session handling. */
export function createApi({
  baseUrl = '/api',
  getToken,
  onUnauthorized,
  fetchImpl = fetch,
}: CreateApiOptions) {
  async function request<T>(
    path: string,
    options: { method: string; body?: unknown; auth?: boolean }
  ): Promise<T> {
    const headers = new Headers();
    const useAuth = options.auth ?? true;

    if (useAuth) {
      const token = getToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    if (options.body !== undefined) {
      headers.set('Content-Type', 'application/json');
    }

    let response: Response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method: options.method,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch {
      throw new ApiError(0, 'NETWORK_ERROR', 'Unable to connect to the server.');
    }

    if (!response.ok) {
      let code = 'UNKNOWN_ERROR';
      let message = response.statusText || 'Request failed';

      try {
        const parsed = (await response.json()) as {
          error?: { code?: string; message?: string };
        };
        if (parsed?.error?.code) {
          code = parsed.error.code;
        }
        if (parsed?.error?.message) {
          message = parsed.error.message;
        }
      } catch {
        // Keep UNKNOWN_ERROR when response body is not JSON.
      }

      if (response.status === 401 && UNAUTHORIZED_SESSION_CODES.has(code)) {
        onUnauthorized?.();
      }

      throw new ApiError(response.status, code, message);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  return {
    login(input: LoginRequest): Promise<LoginResponse> {
      return request<LoginResponse>('/auth/login', {
        method: 'POST',
        body: input,
        auth: false,
      });
    },

    register(input: RegisterRequest): Promise<User> {
      return request<User>('/auth/register', {
        method: 'POST',
        body: input,
        auth: false,
      });
    },

    listEvents(): Promise<{ events: EventDto[] }> {
      return request<{ events: EventDto[] }>('/events', { method: 'GET' });
    },

    searchEvents(params: EventSearchParams): Promise<{ events: EventDto[] }> {
      const search = new URLSearchParams();
      const trimmedQ = params.q?.trim();
      if (trimmedQ) {
        search.set('q', trimmedQ);
      }
      if (params.category) {
        search.set('category', params.category);
      }
      if (params.from) {
        search.set('from', params.from);
      }
      if (params.to) {
        search.set('to', params.to);
      }
      if (params.minPrice !== undefined) {
        search.set('minPrice', String(params.minPrice));
      }
      if (params.maxPrice !== undefined) {
        search.set('maxPrice', String(params.maxPrice));
      }

      const qs = search.toString();
      return request<{ events: EventDto[] }>(
        qs ? `/events/search?${qs}` : '/events/search',
        { method: 'GET' }
      );
    },

    createEvent(input: CreateEventInput): Promise<EventDto> {
      return request<EventDto>('/events', { method: 'POST', body: input });
    },

    updateEvent(id: number, input: UpdateEventInput): Promise<EventDto> {
      return request<EventDto>(`/events/${id}`, { method: 'PUT', body: input });
    },

    deleteEvent(id: number): Promise<void> {
      return request<void>(`/events/${id}`, { method: 'DELETE' });
    },

    addSeats(id: number, seats: number): Promise<EventDto> {
      return request<EventDto>(`/events/${id}/add-seats`, {
        method: 'POST',
        body: { seats },
      });
    },

    bookTickets(eventId: number, tickets: number): Promise<BookingDto> {
      return request<BookingDto>(`/events/${eventId}/book`, {
        method: 'POST',
        body: { tickets },
      });
    },

    cancelBooking(id: number): Promise<BookingDto> {
      return request<BookingDto>(`/bookings/${id}/cancel`, { method: 'POST' });
    },

    myBookings(): Promise<{ bookings: BookingDto[] }> {
      return request<{ bookings: BookingDto[] }>('/bookings/me', { method: 'GET' });
    },
  };
}

const FRIENDLY_MESSAGES: Record<string, string> = {
  EMAIL_ALREADY_REGISTERED: 'An account with this email already exists.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  UNAUTHENTICATED: 'Please sign in to continue.',
  TOKEN_EXPIRED: 'Your session has expired. Please sign in again.',
  INVALID_TOKEN: 'Your session is invalid. Please sign in again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  DUPLICATE_EVENT_CODE: 'An event with this code already exists.',
  EVENT_NOT_FOUND: 'This event could not be found.',
  EVENT_STARTED: 'This event has already started.',
  INSUFFICIENT_SEATS: 'Not enough seats are available for this request.',
  BOOKING_NOT_FOUND: 'This booking could not be found.',
  BOOKING_ALREADY_CANCELLED: 'This booking has already been cancelled.',
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
};

/** Map an ApiError or unknown error into a safe user-facing message. */
export function friendlyMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Something went wrong. Try again.';
  }

  if (error.code === 'VALIDATION_ERROR') {
    return error.message;
  }

  return FRIENDLY_MESSAGES[error.code] ?? 'Something went wrong. Try again.';
}
