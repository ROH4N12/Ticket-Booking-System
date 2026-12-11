import { EventNotFoundError } from '../../src/errors/eventErrors';
import {
  CreateEventData,
  EventRecord,
  EventRepository,
  UpdateEventData,
} from '../../src/repositories/eventRepository';
import { EventService } from '../../src/services/eventService';

class InMemoryEventRepository implements EventRepository {
  public readonly events: EventRecord[] = [];
  private nextId = 1;

  async findByCode(code: string): Promise<EventRecord | null> {
    return this.events.find((event) => event.code === code) ?? null;
  }

  async findById(id: number): Promise<EventRecord | null> {
    return this.events.find((event) => event.id === id && event.deletedAt === null) ?? null;
  }

  async create(data: CreateEventData): Promise<EventRecord> {
    const now = new Date('2026-12-11T00:00:00.000Z');
    const event: EventRecord = {
      id: this.nextId++,
      code: data.code,
      name: data.name,
      venue: data.venue,
      category: data.category,
      startsAt: data.startsAt,
      priceCents: data.priceCents,
      seatsAvailable: data.seatsAvailable,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    this.events.push(event);
    return event;
  }

  async update(id: number, data: UpdateEventData): Promise<EventRecord | null> {
    const index = this.events.findIndex((e) => e.id === id && e.deletedAt === null);
    if (index === -1) return null;
    this.events[index] = {
      ...this.events[index],
      ...data,
      updatedAt: new Date('2026-12-11T01:00:00.000Z'),
    };
    return this.events[index];
  }

  async softDelete(id: number, deletedAt: Date): Promise<EventRecord | null> {
    const index = this.events.findIndex((e) => e.id === id && e.deletedAt === null);
    if (index === -1) return null;
    this.events[index] = {
      ...this.events[index],
      deletedAt,
      updatedAt: deletedAt,
    };
    return this.events[index];
  }
}

function seedEvent(repository: InMemoryEventRepository) {
  return repository.create({
    code: 'EVT100',
    name: 'Summer Rock Concert',
    venue: 'National Stadium',
    category: 'concert',
    startsAt: new Date('2027-06-15T18:00:00.000Z'),
    priceCents: 2500,
    seatsAvailable: 100,
  });
}

describe('EventService.deleteEvent', () => {
  it('marks an event as deleted', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    const service = new EventService(repository);

    await service.deleteEvent(event.id);

    expect(repository.events[0].deletedAt).toBeInstanceOf(Date);
    await expect(repository.findById(event.id)).resolves.toBeNull();
  });

  it('throws EventNotFoundError for an unknown id', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    await expect(service.deleteEvent(999)).rejects.toThrow(EventNotFoundError);
  });

  it('throws EventNotFoundError when deleting an already deleted event', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    const service = new EventService(repository);

    await service.deleteEvent(event.id);

    await expect(service.deleteEvent(event.id)).rejects.toThrow(EventNotFoundError);
  });
});
