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

export interface EventRepository {
  findByCode(code: string): Promise<EventRecord | null>;
  create(data: CreateEventData): Promise<EventRecord>;
}

export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByCode(code: string): Promise<EventRecord | null> {
    return this.prisma.event.findUnique({
      where: { code },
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
}
