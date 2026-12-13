import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { BookingDto } from '../api/types';
import { getBookingRowState, ticketsLabel } from '../lib/bookingState';
import { getCategoryArt } from '../lib/categoryArt';
import { formatDateTime } from '../lib/dates';
import { formatPriceCents } from '../lib/money';

export interface BookingCardProps {
  booking: BookingDto;
  now: Date;
  onCancel: (booking: BookingDto) => void;
}

export function BookingCard({ booking, now, onCancel }: BookingCardProps) {
  const rowState = getBookingRowState(booking, now);
  const art = getCategoryArt(booking.event.category);
  const CategoryIcon = art.Icon;
  const isCancelled = rowState === 'cancelled';

  return (
    <article
      data-state={rowState}
      className="glass ticket-notch flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex items-start gap-4">
        <div
          aria-hidden="true"
          data-category={booking.event.category}
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 ${art.gradientClass} ${
            isCancelled ? 'grayscale opacity-75' : ''
          }`}
        >
          <CategoryIcon className="h-6 w-6 text-ivory/85" aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {isCancelled ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-cancelled/30 bg-cancelled/15 px-2.5 py-0.5 font-semibold text-cancelled">
                <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Cancelled
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-available/30 bg-available/15 px-2.5 py-0.5 font-semibold text-available">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                Confirmed
              </span>
            )}

            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 font-semibold ${art.badgeClass}`}
            >
              {art.label}
            </span>

            <span className="font-medium text-mist">{booking.event.code}</span>
            <span className="text-mist">Booking #{booking.id}</span>
            <span className="text-mist">
              Booked {formatDateTime(booking.bookedAt)}
            </span>
          </div>

          <h2
            tabIndex={-1}
            data-booking-heading={booking.id}
            className="mt-1.5 font-display text-lg font-semibold text-ivory focus:outline-none"
          >
            {booking.event.name}
          </h2>

          <p className="mt-0.5 text-sm text-mist">
            {booking.event.venue} · {formatDateTime(booking.event.startsAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-6 border-t border-white/10 pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs text-mist">Tickets</p>
            <p className="text-sm font-semibold text-ivory">
              {ticketsLabel(booking.tickets)}
            </p>
          </div>

          <div>
            <p className="text-xs text-mist">Total price</p>
            <p className="text-sm font-semibold text-ivory">
              {formatPriceCents(booking.totalPriceCents)}
            </p>
          </div>
        </div>

        {rowState === 'cancellable' && (
          <button
            type="button"
            aria-label={`Cancel booking #${booking.id} for ${booking.event.name}`}
            onClick={() => onCancel(booking)}
            className="min-h-11 rounded-full border border-white/10 bg-danger px-4 py-2 text-xs font-semibold text-ivory transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
          >
            Cancel
          </button>
        )}

        {rowState === 'event_started' && (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-input px-3 py-1.5 text-xs font-medium text-mist">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Event started</span>
          </span>
        )}
      </div>
    </article>
  );
}
