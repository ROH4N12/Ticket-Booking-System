import { NextFunction, Request, Response } from 'express';
import { BookingService } from '../services/bookingService';
import { parsePositiveIntId } from '../utils/eventValidation';

export function createBookingController(bookingService: BookingService) {
  return {
    book: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const eventId = parsePositiveIntId(req.params.id, 'id');
        const booking = await bookingService.bookTickets({
          userId: req.user!.id,
          eventId,
          tickets: req.body?.tickets,
        });
        res.status(201).json(booking);
      } catch (error) {
        next(error);
      }
    },
    cancel: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const bookingId = parsePositiveIntId(req.params.id, 'id');
        const booking = await bookingService.cancelBooking({
          userId: req.user!.id,
          bookingId,
        });
        res.status(200).json(booking);
      } catch (error) {
        next(error);
      }
    },
    listMine: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const bookings = await bookingService.listMyBookings(req.user!.id);
        res.status(200).json({ bookings });
      } catch (error) {
        next(error);
      }
    },
  };
}
