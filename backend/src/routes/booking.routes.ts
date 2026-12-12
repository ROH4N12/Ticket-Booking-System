import { Router } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { createBookingController } from '../controllers/booking.controller';
import { createAuthenticate } from '../middleware/authenticate';
import { PrismaBookingRepository } from '../repositories/bookingRepository';
import { BookingService } from '../services/bookingService';
import { TokenService } from '../services/tokenService';
import { Clock, systemClock } from '../utils/clock';

export function createBookingRouter(clock: Clock = systemClock): Router {
  const bookingRepository = new PrismaBookingRepository(prisma);
  const bookingService = new BookingService(bookingRepository, clock);
  const bookingController = createBookingController(bookingService);

  const tokenService = new TokenService(env.jwtSecret, env.jwtExpiresIn);
  const authenticate = createAuthenticate(tokenService);

  const router = Router();

  router.get('/me', authenticate, bookingController.listMine);
  router.post('/:id/cancel', authenticate, bookingController.cancel);

  return router;
}
