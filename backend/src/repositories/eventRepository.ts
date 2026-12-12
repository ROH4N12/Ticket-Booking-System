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

export interface EventRepository {
  findByCode(code: string): Promise<EventRecord | null>;
  findById?(id: number): Promise<EventRecord | null>;
  findMany?(criteria: EventSearchCriteria): Promise<EventRecord[]>;
  create(data: CreateEventData): Promise<EventRecord>;
  update?(id: number, data: UpdateEventData): Promise<EventRecord | null>;
  softDelete?(id: number, deletedAt: Date): Promise<EventRecord | null>;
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

  async findMany(_criteria: EventSearchCriteria): Promise<EventRecord[]> {
    return this.prisma.event.findMany({
      where: { deletedAt: null },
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
}
