import { ValidationError } from '../errors/authErrors';
import { EventStartedError } from '../errors/bookingErrors';
import { DuplicateEventCodeError, EventNotFoundError } from '../errors/eventErrors';
import { EventRecord, EventRepository } from '../repositories/eventRepository';
import { Clock, systemClock } from '../utils/clock';
import {
  validateCreateEventInput,
  validateUpdateEventInput,
} from '../utils/eventValidation';
import { parseEventSearchCriteria } from '../utils/parseEventSearchCriteria';
import { parseSeatCount } from '../utils/parseSeatCount';

export interface PublicEvent {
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
}

function toPublicEvent(event: EventRecord): PublicEvent {
  return {
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: event.startsAt,
    priceCents: event.priceCents,
    seatsAvailable: event.seatsAvailable,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

export class EventService {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly clock: Clock = systemClock
  ) {}

  async createEvent(rawInput: unknown): Promise<PublicEvent> {
    const input = validateCreateEventInput(rawInput);

    const existing = await this.eventRepository.findByCode(input.code);
    if (existing) {
      throw new DuplicateEventCodeError();
    }

    const created = await this.eventRepository.create(input);
    return toPublicEvent(created);
  }

  async updateEvent(id: number, rawInput: unknown): Promise<PublicEvent> {
    const input = validateUpdateEventInput(rawInput);

    if (!this.eventRepository.findById || !this.eventRepository.update) {
      throw new Error('EventRepository does not support update operations');
    }

    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new EventNotFoundError();
    }

    if (input.code && input.code !== existing.code) {
      const conflict = await this.eventRepository.findByCode(input.code);
      if (conflict && conflict.id !== id) {
        throw new DuplicateEventCodeError();
      }
    }

    const updated = await this.eventRepository.update(id, input);
    if (!updated) {
      throw new EventNotFoundError();
    }

    return toPublicEvent(updated);
  }

  async deleteEvent(id: number): Promise<void> {
    if (!this.eventRepository.softDelete) {
      throw new Error('EventRepository does not support softDelete operations');
    }

    const deleted = await this.eventRepository.softDelete(id, this.clock.now());
    if (!deleted) {
      throw new EventNotFoundError();
    }
  }

  async listEvents(): Promise<PublicEvent[]> {
    if (!this.eventRepository.findMany) {
      throw new Error('EventRepository does not support findMany operations');
    }

    const events = await this.eventRepository.findMany({});
    return events.map(toPublicEvent);
  }

  async searchEvents(rawQuery: unknown): Promise<PublicEvent[]> {
    const criteria = parseEventSearchCriteria(rawQuery);

    if (!this.eventRepository.findMany) {
      throw new Error('EventRepository does not support findMany operations');
    }

    const events = await this.eventRepository.findMany(criteria);
    return events.map(toPublicEvent);
  }

  async addSeats(input: { eventId: unknown; seats: unknown }): Promise<PublicEvent> {
    const seats = parseSeatCount(input.seats);

    if (
      typeof input.eventId !== 'number' ||
      !Number.isSafeInteger(input.eventId) ||
      input.eventId <= 0
    ) {
      throw new ValidationError('eventId must be a positive integer');
    }

    if (!this.eventRepository.addSeats) {
      throw new Error('EventRepository does not support addSeats operations');
    }

    const result = await this.eventRepository.addSeats({
      eventId: input.eventId,
      seats,
      now: this.clock.now(),
    });

    switch (result.outcome) {
      case 'event_not_found':
        throw new EventNotFoundError();
      case 'event_started':
        throw new EventStartedError('Cannot add seats after the event has started');
      case 'seat_limit_exceeded':
        throw new ValidationError('Resulting seats exceed maximum allowed limit');
      case 'added':
        return toPublicEvent(result.event);
    }
  }
}
