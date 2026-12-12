import type { BookingDto, EventDto } from '../api/types';

export const FEW_SEATS_THRESHOLD = 10;

export type EventStatus = 'started' | 'sold_out' | 'few_seats' | 'available';

/** Derive display status from event start time and remaining seat count. */
export function getEventStatus(
  event: Pick<EventDto, 'startsAt' | 'seatsAvailable'>,
  now: Date = new Date()
): EventStatus {
  if (Date.parse(event.startsAt) <= now.getTime()) {
    return 'started';
  }
  if (event.seatsAvailable <= 0) {
    return 'sold_out';
  }
  if (event.seatsAvailable < FEW_SEATS_THRESHOLD) {
    return 'few_seats';
  }
  return 'available';
}

/** Return true only when an event status allows booking. */
export function canBook(status: EventStatus): boolean {
  return status === 'available' || status === 'few_seats';
}

/** Return true when a booking is confirmed and its event has not yet started. */
export function canCancelBooking(
  booking: { status: BookingDto['status']; event: Pick<BookingDto['event'], 'startsAt'> },
  now: Date = new Date()
): boolean {
  return (
    booking.status === 'CONFIRMED' &&
    Date.parse(booking.event.startsAt) > now.getTime()
  );
}
