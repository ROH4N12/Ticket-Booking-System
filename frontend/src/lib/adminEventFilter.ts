import type { EventDto } from '../api/types';

/** Filter events by case-insensitive literal substring match on name, venue, or code. */
export function filterEvents(events: EventDto[], rawQuery: string): EventDto[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return events;
  }

  return events.filter(
    (event) =>
      event.name.toLowerCase().includes(query) ||
      event.venue.toLowerCase().includes(query) ||
      event.code.toLowerCase().includes(query)
  );
}

/** Format the total or filtered event count label with singular/plural grammar. */
export function eventsCountLabel(
  total: number,
  shown: number,
  filtering: boolean
): string {
  const noun = total === 1 ? 'event' : 'events';
  if (filtering) {
    return `${shown} of ${total} ${noun}`;
  }
  return `${total} ${noun}`;
}
