import { BookingStatus, PrismaClient } from '@prisma/client';

const MAX_PG_INT32 = 2_147_483_647;

export interface BookingEventSummary {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
}

export interface BookingWithEvent {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
  totalPriceCents: number;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
  event: BookingEventSummary;
}

export interface CreateConfirmedBookingInput {
  userId: number;
  eventId: number;
  tickets: number;
  now: Date;
}

export type CreateConfirmedBookingResult =
  | { outcome: 'booked'; booking: BookingWithEvent }
  | { outcome: 'event_not_found' }
  | { outcome: 'event_started' }
  | { outcome: 'insufficient_seats'; seatsAvailable: number }
  | { outcome: 'total_too_large' };

export interface BookingRepository {
  createConfirmedBooking(
    input: CreateConfirmedBookingInput
  ): Promise<CreateConfirmedBookingResult>;
}

class TotalTooLargeRollbackError extends Error {}

export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createConfirmedBooking(
    input: CreateConfirmedBookingInput
  ): Promise<CreateConfirmedBookingResult> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const updated = await tx.event.updateMany({
          where: {
            id: input.eventId,
            deletedAt: null,
            startsAt: { gt: input.now },
            seatsAvailable: { gte: input.tickets },
          },
          data: {
            seatsAvailable: { decrement: input.tickets },
          },
        });

        if (updated.count === 1) {
          const event = await tx.event.findUniqueOrThrow({
            where: { id: input.eventId },
          });

          const totalPriceCents = event.priceCents * input.tickets;
          if (!Number.isSafeInteger(totalPriceCents) || totalPriceCents > MAX_PG_INT32) {
            throw new TotalTooLargeRollbackError();
          }

          const booking = await tx.booking.create({
            data: {
              userId: input.userId,
              eventId: input.eventId,
              tickets: input.tickets,
              totalPriceCents,
              status: 'CONFIRMED',
              bookedAt: input.now,
            },
          });

          return {
            outcome: 'booked',
            booking: {
              ...booking,
              event: {
                id: event.id,
                code: event.code,
                name: event.name,
                venue: event.venue,
                category: event.category,
                startsAt: event.startsAt,
              },
            },
          };
        }

        const event = await tx.event.findFirst({
          where: { id: input.eventId, deletedAt: null },
        });

        if (!event) {
          return { outcome: 'event_not_found' };
        }

        if (event.startsAt.getTime() <= input.now.getTime()) {
          return { outcome: 'event_started' };
        }

        return {
          outcome: 'insufficient_seats',
          seatsAvailable: event.seatsAvailable,
        };
      });
    } catch (error) {
      if (error instanceof TotalTooLargeRollbackError) {
        return { outcome: 'total_too_large' };
      }
      throw error;
    }
  }
}
