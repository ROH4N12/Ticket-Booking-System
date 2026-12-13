import { Prisma, PrismaClient } from '@prisma/client';
import { MAX_PG_INT32 } from '../config/limits';
import { DuplicateEventCodeError } from '../errors/eventErrors';

export interface EventRecord {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
  priceCents: number;
  seatsAvailable: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface CreateEventData {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
  priceCents: number;
  seatsAvailable: number;
}

export type UpdateEventData = Partial<Omit<CreateEventData, 'seatsAvailable'>>;

export interface EventSearchCriteria {
  q?: string;
  category?: string;
  from?: Date;
  to?: Date;
  minPriceCents?: number;
  maxPriceCents?: number;
}

export interface AddSeatsInput {
  eventId: number;
  seats: number;
  now: Date;
}

export type AddSeatsResult =
  | { outcome: 'added'; event: EventRecord }
  | { outcome: 'event_not_found' }
  | { outcome: 'event_started' }
  | { outcome: 'seat_limit_exceeded' };

export interface EventRepository {
  findByCode(code: string): Promise<EventRecord | null>;
  findById?(id: number): Promise<EventRecord | null>;
  findMany?(criteria: EventSearchCriteria): Promise<EventRecord[]>;
  create(data: CreateEventData): Promise<EventRecord>;
  update?(id: number, data: UpdateEventData): Promise<EventRecord | null>;
  softDelete?(id: number, deletedAt: Date): Promise<EventRecord | null>;
  addSeats?(input: AddSeatsInput): Promise<AddSeatsResult>;
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByCode(code: string): Promise<EventRecord | null> {
    return this.prisma.event.findUnique({
      where: { code },
    });
  }

  async findById(id: number): Promise<EventRecord | null> {
    return this.prisma.event.findFirst({
      where: { id, deletedAt: null },
    });
  }

  async findMany(criteria: EventSearchCriteria): Promise<EventRecord[]> {
    const where: Prisma.EventWhereInput = { deletedAt: null };

    if (criteria.q !== undefined) {
      const escapedQ = escapeLikePattern(criteria.q);
      where.OR = [
        { name: { contains: escapedQ, mode: 'insensitive' } },
        { venue: { contains: escapedQ, mode: 'insensitive' } },
      ];
    }

    if (criteria.category !== undefined) {
      where.category = criteria.category;
    }

    if (criteria.from !== undefined || criteria.to !== undefined) {
      where.startsAt = {
        ...(criteria.from !== undefined ? { gte: criteria.from } : {}),
        ...(criteria.to !== undefined ? { lte: criteria.to } : {}),
      };
    }

    if (criteria.minPriceCents !== undefined || criteria.maxPriceCents !== undefined) {
      where.priceCents = {
        ...(criteria.minPriceCents !== undefined ? { gte: criteria.minPriceCents } : {}),
        ...(criteria.maxPriceCents !== undefined ? { lte: criteria.maxPriceCents } : {}),
      };
    }

    return this.prisma.event.findMany({
      where,
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
    });
  }

  async create(data: CreateEventData): Promise<EventRecord> {
    try {
      return await this.prisma.event.create({
        data,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DuplicateEventCodeError();
      }
      throw error;
    }
  }

  async update(id: number, data: UpdateEventData): Promise<EventRecord | null> {
    try {
      return await this.prisma.event.update({
        where: { id, deletedAt: null },
        data,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new DuplicateEventCodeError();
        }
        if (error.code === 'P2025') {
          return null;
        }
      }
      throw error;
    }
  }

  async softDelete(id: number, deletedAt: Date): Promise<EventRecord | null> {
    const result = await this.prisma.event.updateMany({
      where: { id, deletedAt: null },
      data: { deletedAt },
    });

    if (result.count === 0) {
      return null;
    }

    return this.prisma.event.findUnique({ where: { id } });
  }

  async addSeats(input: AddSeatsInput): Promise<AddSeatsResult> {
    return this.prisma.$transaction(async (tx) => {
      // Lock the Event row first (matching createConfirmedBooking's lock order)
      // so concurrent bookings/cancellations cannot invalidate the capacity sum.
      const lockedRows = await tx.$queryRaw<
        Array<{
          id: number;
          seatsAvailable: number;
          startsAt: Date;
          deletedAt: Date | null;
        }>
      >`
        SELECT id, "seatsAvailable", "startsAt", "deletedAt"
        FROM "Event"
        WHERE id = ${input.eventId}
        FOR UPDATE
      `;

      const existing = lockedRows[0];
      if (!existing || existing.deletedAt !== null) {
        return { outcome: 'event_not_found' };
      }

      if (existing.startsAt.getTime() <= input.now.getTime()) {
        return { outcome: 'event_started' };
      }

      const confirmedAggregate = await tx.booking.aggregate({
        where: {
          eventId: input.eventId,
          status: 'CONFIRMED',
        },
        _sum: {
          tickets: true,
        },
      });

      const confirmedTickets = BigInt(confirmedAggregate._sum.tickets ?? 0);
      const totalCapacity =
        BigInt(existing.seatsAvailable) + confirmedTickets + BigInt(input.seats);

      if (totalCapacity > BigInt(MAX_PG_INT32)) {
        return { outcome: 'seat_limit_exceeded' };
      }

      const event = await tx.event.update({
        where: { id: input.eventId },
        data: {
          seatsAvailable: { increment: input.seats },
        },
      });

      return { outcome: 'added', event };
    });
  }
}
