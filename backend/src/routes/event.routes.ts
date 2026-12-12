import { Router } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { createEventController } from '../controllers/event.controller';
import { createAuthenticate } from '../middleware/authenticate';
import { requireAdmin } from '../middleware/requireAdmin';
import { PrismaEventRepository } from '../repositories/eventRepository';
import { EventService } from '../services/eventService';
import { TokenService } from '../services/tokenService';

const eventRepository = new PrismaEventRepository(prisma);
const eventService = new EventService(eventRepository);
const eventController = createEventController(eventService);

const tokenService = new TokenService(env.jwtSecret, env.jwtExpiresIn);
const authenticate = createAuthenticate(tokenService);

const eventRouter = Router();

eventRouter.get('/', authenticate, eventController.list);
eventRouter.get('/search', authenticate, eventController.search);
eventRouter.post('/', authenticate, requireAdmin, eventController.create);
eventRouter.put('/:id', authenticate, requireAdmin, eventController.update);
eventRouter.delete('/:id', authenticate, requireAdmin, eventController.remove);

export { eventRouter };
