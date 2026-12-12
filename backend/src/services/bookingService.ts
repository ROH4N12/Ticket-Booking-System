import { BookingStatus } from '@prisma/client';
import { ValidationError } from '../errors/authErrors';
import { EventStartedError, InsufficientSeatsError } from '../errors/bookingErrors';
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

export interface BookTicketsInput {
  userId: number;
  eventId: unknown;
  tickets: unknown;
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
}
