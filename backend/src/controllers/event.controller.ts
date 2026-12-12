import { NextFunction, Request, Response } from 'express';
import { EventService } from '../services/eventService';
import { parsePositiveIntId } from '../utils/eventValidation';

export function createEventController(eventService: EventService) {
  return {
    list: async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const events = await eventService.listEvents();
        res.status(200).json({ events });
      } catch (error) {
        next(error);
      }
    },
    search: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const events = await eventService.searchEvents(req.query);
        res.status(200).json({ events });
      } catch (error) {
        next(error);
      }
    },
    create: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const event = await eventService.createEvent(req.body);
        res.status(201).json(event);
      } catch (error) {
        next(error);
      }
    },
    update: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const id = parsePositiveIntId(req.params.id, 'id');
        const event = await eventService.updateEvent(id, req.body);
        res.status(200).json(event);
      } catch (error) {
        next(error);
      }
    },
    remove: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const id = parsePositiveIntId(req.params.id, 'id');
        await eventService.deleteEvent(id);
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    },
    addSeats: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const id = parsePositiveIntId(req.params.id, 'id');
        const event = await eventService.addSeats({
          eventId: id,
          seats: req.body?.seats,
        });
        res.status(200).json(event);
      } catch (error) {
        next(error);
      }
    },
  };
}
