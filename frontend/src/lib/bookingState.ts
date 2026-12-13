import type { BookingDto } from '../api/types';
import { canCancelBooking } from './eventStatus';

export type BookingRowState = 'cancellable' | 'event_started' | 'cancelled';

/** Derive display state for a booking row from its status and event start time. */
export function getBookingRowState(
  booking: {
    status: BookingDto['status'];
    event: Pick<BookingDto['event'], 'startsAt'>;
  },
  now: Date = new Date()
): BookingRowState {
  if (booking.status === 'CANCELLED') {
    return 'cancelled';
  }
  return canCancelBooking(booking, now) ? 'cancellable' : 'event_started';
}

/** Format a ticket count with singular or plural noun. */
export function ticketsLabel(count: number): string {
  return count === 1 ? '1 ticket' : `${count} tickets`;
}
