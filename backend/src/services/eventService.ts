import { DuplicateEventCodeError } from '../errors/eventErrors';
import { EventRecord, EventRepository } from '../repositories/eventRepository';
import { validateCreateEventInput } from '../utils/eventValidation';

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
  constructor(private readonly eventRepository: EventRepository) {}

  async createEvent(rawInput: unknown): Promise<PublicEvent> {
    const input = validateCreateEventInput(rawInput);

    const existing = await this.eventRepository.findByCode(input.code);
    if (existing) {
      throw new DuplicateEventCodeError();
    }

    const created = await this.eventRepository.create(input);
    return toPublicEvent(created);
  }
}
