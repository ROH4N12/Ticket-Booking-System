import { NextFunction, Request, Response } from 'express';
import { EventService } from '../services/eventService';

export function createEventController(eventService: EventService) {
  return {
    create: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const event = await eventService.createEvent(req.body);
        res.status(201).json(event);
      } catch (error) {
        next(error);
      }
    },
  };
}
