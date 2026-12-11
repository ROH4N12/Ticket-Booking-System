import { ValidationError } from '../../src/errors/authErrors';
import { DuplicateEventCodeError, EventNotFoundError } from '../../src/errors/eventErrors';
import {
  CreateEventData,
  EventRecord,
  EventRepository,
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

  async update(
    id: number,
    data: Partial<Omit<CreateEventData, 'seatsAvailable'>>
  ): Promise<EventRecord | null> {
    const index = this.events.findIndex((e) => e.id === id && e.deletedAt === null);
    if (index === -1) {
      return null;
    }
    const existing = this.events[index];
    const updated: EventRecord = {
      ...existing,
      ...data,
      updatedAt: new Date('2026-12-11T01:00:00.000Z'),
    };
    this.events[index] = updated;
    return updated;
  }
}

function seedEvent(repository: InMemoryEventRepository, overrides: Partial<CreateEventData> = {}) {
  return repository.create({
    code: 'EVT100',
    name: 'Summer Rock Concert',
    venue: 'National Stadium',
    category: 'concert',
    startsAt: new Date('2027-06-15T18:00:00.000Z'),
    priceCents: 2500,
    seatsAvailable: 100,
    ...overrides,
  });
}

describe('EventService.updateEvent', () => {
  it('updates only the fields provided and leaves others unchanged', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    const service = new EventService(repository);

    const updated = await service.updateEvent(event.id, {
      name: 'Updated Concert Name',
      priceCents: 3000,
    });

    expect(updated).toEqual({
      id: event.id,
      code: 'EVT100',
      name: 'Updated Concert Name',
      venue: 'National Stadium',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 3000,
      seatsAvailable: 100,
      createdAt: event.createdAt,
      updatedAt: expect.any(Date),
    });
  });

  it('normalizes code and category on update', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    const service = new EventService(repository);

    const updated = await service.updateEvent(event.id, {
      code: '  evt200  ',
      category: '  THEATRE  ',
    });

    expect(updated.code).toBe('EVT200');
    expect(updated.category).toBe('theatre');
  });

  it('does not throw when keeping the event own code', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository, { code: 'EVT100' });
    const service = new EventService(repository);

    const updated = await service.updateEvent(event.id, {
      code: 'evt100',
      name: 'Same Code Update',
    });

    expect(updated.code).toBe('EVT100');
    expect(updated.name).toBe('Same Code Update');
  });

  it('throws DuplicateEventCodeError when changing to another event code', async () => {
    const repository = new InMemoryEventRepository();
    const first = await seedEvent(repository, { code: 'EVT100' });
    await seedEvent(repository, { code: 'EVT200' });
    const service = new EventService(repository);

    await expect(
      service.updateEvent(first.id, { code: 'evt200' })
    ).rejects.toThrow(DuplicateEventCodeError);
  });

  it('throws EventNotFoundError for an unknown id', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    await expect(
      service.updateEvent(999, { name: 'Does Not Exist' })
    ).rejects.toThrow(EventNotFoundError);
  });

  it('throws EventNotFoundError for a soft-deleted event', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    repository.events[0].deletedAt = new Date('2026-12-11T00:30:00.000Z');
    const service = new EventService(repository);

    await expect(
      service.updateEvent(event.id, { name: 'Deleted Event' })
    ).rejects.toThrow(EventNotFoundError);
  });

  it('throws ValidationError mentioning add-seats when seatsAvailable is in input', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    const service = new EventService(repository);

    await expect(
      service.updateEvent(event.id, { seatsAvailable: 200 })
    ).rejects.toThrow(ValidationError);

    await expect(
      service.updateEvent(event.id, { seatsAvailable: 200 })
    ).rejects.toThrow(/add-seats/i);
  });

  it('throws ValidationError when input is empty', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    const service = new EventService(repository);

    await expect(service.updateEvent(event.id, {})).rejects.toThrow(ValidationError);
  });

  test.each<[string, Record<string, unknown>]>([
    ['negative price', { priceCents: -1 }],
    ['bad category', { category: 'festival' }],
    ['blank name', { name: '   ' }],
    ['malformed date', { startsAt: '2027-06-15' }],
  ])('throws ValidationError for %s and changes nothing', async (_label, invalidPatch) => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository);
    const service = new EventService(repository);

    await expect(service.updateEvent(event.id, invalidPatch)).rejects.toThrow(
      ValidationError
    );

    expect(repository.events[0]).toEqual(event);
  });

  it('keeps seatsAvailable unchanged after any update', async () => {
    const repository = new InMemoryEventRepository();
    const event = await seedEvent(repository, { seatsAvailable: 75 });
    const service = new EventService(repository);

    const updated = await service.updateEvent(event.id, {
      name: 'New Name',
      venue: 'New Venue',
      priceCents: 1500,
    });

    expect(updated.seatsAvailable).toBe(75);
    expect(repository.events[0].seatsAvailable).toBe(75);
  });
});
