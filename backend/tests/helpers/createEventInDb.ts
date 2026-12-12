import { prisma } from '../../src/config/prisma';
import { EventRecord } from '../../src/repositories/eventRepository';

let eventCounter = 0;

export interface CreateEventInDbOverrides {
  code?: string;
  name?: string;
  venue?: string;
  category?: string;
  startsAt?: Date;
  priceCents?: number;
  seatsAvailable?: number;
  deletedAt?: Date | null;
}

export async function createEventInDb(
  overrides: CreateEventInDbOverrides = {}
): Promise<EventRecord> {
  eventCounter += 1;

  return prisma.event.create({
    data: {
      code: overrides.code ?? `EVT${String(eventCounter).padStart(3, '0')}`,
      name: overrides.name ?? `Sample Event ${eventCounter}`,
      venue: overrides.venue ?? 'National Stadium',
      category: overrides.category ?? 'concert',
      startsAt: overrides.startsAt ?? new Date('2027-06-15T18:00:00.000Z'),
      priceCents: overrides.priceCents ?? 2500,
      seatsAvailable: overrides.seatsAvailable ?? 100,
      deletedAt: overrides.deletedAt ?? null,
    },
  });
}
