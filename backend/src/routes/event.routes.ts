import { Router } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { createBookingController } from '../controllers/booking.controller';
import { createEventController } from '../controllers/event.controller';
import { createAuthenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { PrismaBookingRepository } from '../repositories/bookingRepository';
import { PrismaEventRepository } from '../repositories/eventRepository';
import { BookingService } from '../services/bookingService';
import { EventService } from '../services/eventService';
import { TokenService } from '../services/tokenService';
import { Clock, systemClock } from '../utils/clock';

export function createEventRouter(clock: Clock = systemClock): Router {
  const eventRepository = new PrismaEventRepository(prisma);
  const eventService = new EventService(eventRepository, clock);
  const eventController = createEventController(eventService);

  const bookingRepository = new PrismaBookingRepository(prisma);
  const bookingService = new BookingService(bookingRepository, clock);
  const bookingController = createBookingController(bookingService);

  const tokenService = new TokenService(env.jwtSecret, env.jwtExpiresIn);
  const authenticate = createAuthenticate(tokenService);

  const router = Router();

  router.get('/', authenticate, eventController.list);
  router.get('/search', authenticate, eventController.search);
  router.post('/', authenticate, requireAdmin, eventController.create);
  router.post('/:id/book', authenticate, bookingController.book);
  router.post('/:id/add-seats', authenticate, requireAdmin, eventController.addSeats);
  router.put('/:id', authenticate, requireAdmin, eventController.update);
  router.delete('/:id', authenticate, requireAdmin, eventController.remove);

  return router;
}

export const eventRouter = createEventRouter();
