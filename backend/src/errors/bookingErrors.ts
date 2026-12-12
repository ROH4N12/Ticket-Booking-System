import { AppError } from './appError';

export class EventStartedError extends AppError {
  constructor(message = 'Cannot book an event that has already started') {
    super(409, 'EVENT_STARTED', message);
  }
}

export class InsufficientSeatsError extends AppError {
  constructor(seatsAvailable?: number) {
    const message =
      seatsAvailable !== undefined
        ? `Not enough seats available (${seatsAvailable} left)`
        : 'Not enough seats available';
    super(409, 'INSUFFICIENT_SEATS', message);
  }
}

export class BookingNotFoundError extends AppError {
  constructor(message = 'Booking not found') {
    super(404, 'BOOKING_NOT_FOUND', message);
  }
}

export class BookingAlreadyCancelledError extends AppError {
  constructor(message = 'Booking is already cancelled') {
    super(409, 'BOOKING_ALREADY_CANCELLED', message);
  }
}
