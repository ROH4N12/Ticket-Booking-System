import { Prisma, PrismaClient } from '@prisma/client';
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
    const MAX_PG_INT32 = 2_147_483_647;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.event.updateMany({
        where: {
          id: input.eventId,
          deletedAt: null,
          startsAt: { gt: input.now },
          seatsAvailable: { lte: MAX_PG_INT32 - input.seats },
        },
        data: {
          seatsAvailable: { increment: input.seats },
        },
      });

      if (updated.count === 1) {
        const event = await tx.event.findUniqueOrThrow({
          where: { id: input.eventId },
        });
        return { outcome: 'added', event };
      }

      const existing = await tx.event.findFirst({
        where: { id: input.eventId, deletedAt: null },
      });

      if (!existing) {
        return { outcome: 'event_not_found' };
      }

      if (existing.startsAt.getTime() <= input.now.getTime()) {
        return { outcome: 'event_started' };
      }

      return { outcome: 'seat_limit_exceeded' };
    });
  }
}
