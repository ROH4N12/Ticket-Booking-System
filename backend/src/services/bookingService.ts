import { BookingStatus } from '@prisma/client';
import { ValidationError } from '../errors/authErrors';
import {
  BookingAlreadyCancelledError,
  BookingNotFoundError,
  EventStartedError,
  InsufficientSeatsError,
} from '../errors/bookingErrors';
import { EventNotFoundError } from '../errors/eventErrors';
import {
  BookingEventSummary,
  BookingRepository,
  BookingWithEvent,
} from '../repositories/bookingRepository';
import { Clock, systemClock } from '../utils/clock';
import { parseTicketCount } from '../utils/parseTicketCount';

export interface PublicBooking {
  id: number;
  eventId: number;
  tickets: number;
  totalPriceCents: number;
  status: BookingStatus;
  bookedAt: Date;
  event: BookingEventSummary;
}

export interface CancelledBooking extends PublicBooking {
  cancelledAt: Date | null;
}

export interface BookTicketsInput {
  userId: number;
  eventId: unknown;
  tickets: unknown;
}

export interface CancelBookingInput {
  userId: number;
  bookingId: unknown;
}

function toPublicBooking(booking: BookingWithEvent): PublicBooking {
  return {
    id: booking.id,
    eventId: booking.eventId,
    tickets: booking.tickets,
    totalPriceCents: booking.totalPriceCents,
    status: booking.status,
    bookedAt: booking.bookedAt,
    event: {
      id: booking.event.id,
      code: booking.event.code,
      name: booking.event.name,
      venue: booking.event.venue,
      category: booking.event.category,
      startsAt: booking.event.startsAt,
    },
  };
}

export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly clock: Clock = systemClock
  ) {}

  async bookTickets(input: BookTicketsInput): Promise<PublicBooking> {
    const tickets = parseTicketCount(input.tickets);

    if (
      typeof input.eventId !== 'number' ||
      !Number.isSafeInteger(input.eventId) ||
      input.eventId <= 0
    ) {
      throw new ValidationError('eventId must be a positive integer');
    }

    const result = await this.bookingRepository.createConfirmedBooking({
      userId: input.userId,
      eventId: input.eventId,
      tickets,
      now: this.clock.now(),
    });

    switch (result.outcome) {
      case 'event_not_found':
        throw new EventNotFoundError();
      case 'event_started':
        throw new EventStartedError();
      case 'insufficient_seats':
        throw new InsufficientSeatsError(result.seatsAvailable);
      case 'total_too_large':
        throw new ValidationError('Total booking price exceeds maximum allowed amount');
      case 'booked':
        return toPublicBooking(result.booking);
    }
  }

  async cancelBooking(input: CancelBookingInput): Promise<CancelledBooking> {
    const bookingId = parsePositiveBookingId(input.bookingId);

    if (!this.bookingRepository.cancelConfirmedBooking) {
      throw new Error('BookingRepository does not support cancelConfirmedBooking');
    }

    const result = await this.bookingRepository.cancelConfirmedBooking({
      userId: input.userId,
      bookingId,
      now: this.clock.now(),
    });

    switch (result.outcome) {
      case 'booking_not_found':
        throw new BookingNotFoundError();
      case 'already_cancelled':
        throw new BookingAlreadyCancelledError();
      case 'event_started':
        throw new EventStartedError(
          'Cannot cancel a booking after the event has started'
        );
      case 'cancelled':
        return {
          ...toPublicBooking(result.booking),
          cancelledAt: result.booking.cancelledAt,
        };
    }
  }

  async listMyBookings(userId: number): Promise<CancelledBooking[]> {
    if (!this.bookingRepository.findByUserId) {
      throw new Error('BookingRepository does not support findByUserId');
    }

    const bookings = await this.bookingRepository.findByUserId(userId);
    return bookings.map((booking) => ({
      ...toPublicBooking(booking),
      cancelledAt: booking.cancelledAt,
    }));
  }
}

function parsePositiveBookingId(rawId: unknown): number {
  if (typeof rawId === 'number') {
    if (!Number.isSafeInteger(rawId) || rawId <= 0) {
      throw new ValidationError('bookingId must be a positive integer');
    }
    return rawId;
  }

  if (typeof rawId === 'string' && /^\d+$/.test(rawId)) {
    const parsed = Number(rawId);
    if (Number.isSafeInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }

  throw new ValidationError('bookingId must be a positive integer');
}
