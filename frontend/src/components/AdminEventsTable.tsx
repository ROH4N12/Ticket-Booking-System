import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type { EventDto } from '../api/types';
import { getCategoryArt } from '../lib/categoryArt';
import { formatDateTime } from '../lib/dates';
import { getEventStatus, type EventStatus } from '../lib/eventStatus';
import { formatPriceCents } from '../lib/money';

export interface AdminEventsTableProps {
  events: EventDto[];
  now: Date;
  onEdit: (event: EventDto) => void;
  onAddSeats: (event: EventDto) => void;
  onDelete: (event: EventDto) => void;
}

const ADMIN_EVENT_STATUS: Record<
  EventStatus,
  { label: string; badgeClass: string; Icon: LucideIcon }
> = {
  available: {
    label: 'Available',
    badgeClass: 'border-available/30 bg-available/15 text-available',
    Icon: CheckCircle2,
  },
  few_seats: {
    label: 'Few seats left',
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
    badgeClass: 'border-white/15 bg-input text-mist',
    Icon: Clock,
  },
};

export function AdminEventsTable({
  events,
  now,
  onEdit,
  onAddSeats,
  onDelete,
}: AdminEventsTableProps) {
  return (
    <div
      role="region"
      aria-label="Events table"
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
    >
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Events</caption>
        <thead>
          <tr className="border-b border-white/10 text-xs font-semibold text-mist">
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Code
            </th>
            <th scope="col" className="px-3 py-3">
              Name
            </th>
            <th scope="col" className="px-3 py-3">
              Venue
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Category
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Date and time
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Price
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Seats left
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3">
              Status
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10 text-sm">
          {events.map((event) => {
            const status = getEventStatus(event, now);
            const statusMeta = ADMIN_EVENT_STATUS[status];
            const StatusIcon = statusMeta.Icon;
            const categoryArt = getCategoryArt(event.category);
            const isStarted = status === 'started';

            return (
              <tr
                key={event.id}
                data-status={status}
                className="transition-colors hover:bg-white/5"
              >
                <td className="whitespace-nowrap px-3 py-3.5 text-xs font-medium text-mist">
                  {event.code}
                </td>
                <th
                  scope="row"
                  className="max-w-44 px-3 py-3.5 font-display text-sm font-semibold leading-snug text-ivory"
                >
                  {event.name}
                </th>
                <td className="max-w-44 px-3 py-3.5 text-xs leading-relaxed text-mist">
                  {event.venue}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryArt.badgeClass}`}
                  >
                    {categoryArt.label}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-sm text-ivory">
                  {formatDateTime(event.startsAt)}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-sm font-medium text-ivory">
                  {formatPriceCents(event.priceCents)}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-sm text-ivory">
                  {event.seatsAvailable}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                  >
                    <StatusIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{statusMeta.label}</span>
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      disabled={isStarted}
                      aria-label={`Add seats to ${event.name}`}
                      onClick={() => onAddSeats(event)}
                      className="min-h-11 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-white/15 active:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
                    >
                      Add seats
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${event.name}`}
                      onClick={() => onEdit(event)}
                      className="min-h-11 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-white/15 active:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${event.name}`}
                      onClick={() => onDelete(event)}
                      className="min-h-11 rounded-full border border-soldout/25 bg-danger px-2.5 py-1.5 text-xs font-semibold text-ivory transition-opacity hover:opacity-90 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
