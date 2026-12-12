import { Booking, BookingStatus } from '@prisma/client';
import { prisma } from '../../src/config/prisma';
import { createUserWithToken } from './authHelpers';
import { createEventInDb } from './createEventInDb';

export interface CreateBookingInDbOverrides {
  userId?: number;
  eventId?: number;
  tickets?: number;
  totalPriceCents?: number;
  status?: BookingStatus;
  bookedAt?: Date;
  cancelledAt?: Date | null;
}

export async function createBookingInDb(
  overrides: CreateBookingInDbOverrides = {}
): Promise<Booking> {
  const userId = overrides.userId ?? (await createUserWithToken('USER')).user.id;
  const eventId = overrides.eventId ?? (await createEventInDb()).id;
  const tickets = overrides.tickets ?? 2;
  const status = overrides.status ?? 'CONFIRMED';
  const cancelledAt =
    overrides.cancelledAt !== undefined
      ? overrides.cancelledAt
      : status === 'CANCELLED'
        ? new Date('2026-12-12T12:00:00.000Z')
        : null;

  return prisma.booking.create({
    data: {
      userId,
      eventId,
      tickets,
      totalPriceCents: overrides.totalPriceCents ?? tickets * 2500,
      status,
      bookedAt: overrides.bookedAt ?? new Date('2026-12-12T10:00:00.000Z'),
      cancelledAt,
    },
  });
}
