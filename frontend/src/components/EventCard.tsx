import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { EventDto } from '../api/types';
import { getCategoryArt } from '../lib/categoryArt';
import { formatDateTime } from '../lib/dates';
import { canBook, getEventStatus } from '../lib/eventStatus';
import { formatPriceCents } from '../lib/money';

export interface EventCardProps {
  event: EventDto;
  now: Date;
  onBook: (event: EventDto) => void;
}

export function EventCard({ event, now, onBook }: EventCardProps) {
  const status = getEventStatus(event, now);
  const bookable = canBook(status);
  const art = getCategoryArt(event.category);
  const CategoryIcon = art.Icon;

  const statusConfig = {
    available: {
      label: `${event.seatsAvailable} seats available`,
      badgeClass: 'border-available/30 bg-available/15 text-available',
      Icon: CheckCircle2,
    },
    few_seats: {
      label: `Few seats left (${event.seatsAvailable})`,
      badgeClass: 'border-few/30 bg-few/15 text-few',
      Icon: AlertTriangle,
    },
    sold_out: {
      label: 'Sold out',
      badgeClass: 'border-soldout/30 bg-soldout/15 text-soldout',
      Icon: XCircle,
    },
    started: {
      label: 'Started',
      badgeClass: 'border-white/15 bg-white/10 text-mist',
      Icon: Clock,
    },
  }[status];

  const StatusIcon = statusConfig.Icon;

  return (
    <article
      data-status={status}
      className={`glass ticket-notch flex flex-col rounded-2xl p-4 transition-all sm:p-5 ${
        status === 'started'
          ? 'opacity-65'
          : bookable
            ? 'hover:border-white/35'
            : ''
      }`}
    >
      <div
        aria-hidden="true"
        data-category={event.category}
        className={`relative flex h-36 items-center justify-center overflow-hidden rounded-xl border border-white/10 ${art.gradientClass} ${
          status === 'sold_out'
            ? 'grayscale opacity-75'
            : status === 'started'
              ? 'opacity-75'
              : ''
        }`}
      >
        <CategoryIcon className="h-9 w-9 text-ivory/80" aria-hidden="true" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${art.badgeClass}`}
        >
          {art.label}
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusConfig.badgeClass}`}
        >
          <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{statusConfig.label}</span>
        </span>
      </div>

      <p className="mt-3 text-xs font-medium text-mist">{event.code}</p>

      <h2 className="mt-1 font-display text-lg leading-snug font-semibold text-ivory">
        {event.name}
      </h2>

      <p className="mt-1 text-sm text-mist">{event.venue}</p>
      <p className="mt-0.5 text-sm text-mist">{formatDateTime(event.startsAt)}</p>

      <div className="my-3.5 border-t border-dashed border-white/20" />

      <div className="mt-auto flex items-center justify-between gap-2">
        <span className="text-xs text-mist">Ticket price</span>
        <span className="text-base font-semibold text-ivory">
          {formatPriceCents(event.priceCents)}
        </span>
      </div>

      {bookable ? (
        <button
          type="button"
          aria-label={`Book Tickets for ${event.name}`}
          onClick={() => onBook(event)}
          className="mt-4 min-h-11 w-full rounded-full bg-brass px-4 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
        >
          Book Tickets
        </button>
      ) : (
        <button
          type="button"
          disabled
          className={`mt-4 min-h-11 w-full cursor-not-allowed rounded-full border px-4 py-2.5 text-sm font-semibold text-mist sm:min-h-0 ${
            status === 'sold_out'
              ? 'border-soldout/25 bg-oxblood/25'
              : 'border-white/10 bg-ink/50'
          }`}
        >
          {status === 'sold_out' ? 'Sold out' : 'Started'}
        </button>
      )}
    </article>
  );
}
