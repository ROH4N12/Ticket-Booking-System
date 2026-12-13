import { BookingStatus, PrismaClient } from '@prisma/client';
import { MAX_PG_INT32 } from '../config/limits';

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

export interface CancelConfirmedBookingInput {
  userId: number;
  bookingId: number;
  now: Date;
}

export type CancelConfirmedBookingResult =
  | { outcome: 'cancelled'; booking: BookingWithEvent }
  | { outcome: 'booking_not_found' }
  | { outcome: 'already_cancelled' }
  | { outcome: 'event_started' };

export interface BookingRepository {
  createConfirmedBooking(
    input: CreateConfirmedBookingInput
  ): Promise<CreateConfirmedBookingResult>;
  cancelConfirmedBooking?(
    input: CancelConfirmedBookingInput
  ): Promise<CancelConfirmedBookingResult>;
  findByUserId?(userId: number): Promise<BookingWithEvent[]>;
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

  async cancelConfirmedBooking(
    input: CancelConfirmedBookingInput
  ): Promise<CancelConfirmedBookingResult> {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.booking.updateMany({
        where: {
          id: input.bookingId,
          userId: input.userId,
          status: 'CONFIRMED',
          event: {
            startsAt: { gt: input.now },
          },
        },
        data: {
          status: 'CANCELLED',
          cancelledAt: input.now,
        },
      });

      if (updated.count === 1) {
        const booking = await tx.booking.findUniqueOrThrow({
          where: { id: input.bookingId },
        });

        const event = await tx.event.update({
          where: { id: booking.eventId },
          data: {
            seatsAvailable: { increment: booking.tickets },
          },
        });

        return {
          outcome: 'cancelled',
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

      const existing = await tx.booking.findFirst({
        where: {
          id: input.bookingId,
          userId: input.userId,
        },
      });

      if (!existing) {
        return { outcome: 'booking_not_found' };
      }

      if (existing.status === 'CANCELLED') {
        return { outcome: 'already_cancelled' };
      }

      return { outcome: 'event_started' };
    });
  }

  async findByUserId(userId: number): Promise<BookingWithEvent[]> {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
      include: {
        event: {
          select: {
            id: true,
            code: true,
            name: true,
            venue: true,
            category: true,
            startsAt: true,
          },
        },
      },
    });

    return bookings;
  }
}
