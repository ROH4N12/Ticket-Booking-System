import { ValidationError } from '../../src/errors/authErrors';
import { DuplicateEventCodeError } from '../../src/errors/eventErrors';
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
}

function validInput(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    code: 'EVT100',
    name: 'Summer Rock Concert',
    venue: 'National Stadium',
    category: 'concert',
    startsAt: '2027-06-15T18:00:00.000Z',
    priceCents: 2500,
    seatsAvailable: 100,
    ...overrides,
  };
}

describe('EventService.createEvent', () => {
  it('creates an event and returns every field plus an id', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(validInput());

    expect(created).toEqual({
      id: 1,
      code: 'EVT100',
      name: 'Summer Rock Concert',
      venue: 'National Stadium',
      category: 'concert',
      startsAt: new Date('2027-06-15T18:00:00.000Z'),
      priceCents: 2500,
      seatsAvailable: 100,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  it('trims and uppercases the event code', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(validInput({ code: '  evt100  ' }));

    expect(created.code).toBe('EVT100');
  });

  it('trims name and venue', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(
      validInput({
        name: '  Summer Rock Concert  ',
        venue: '  National Stadium  ',
      })
    );

    expect(created.name).toBe('Summer Rock Concert');
    expect(created.venue).toBe('National Stadium');
  });

  it('normalizes category to lowercase', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(validInput({ category: '  CONCERT  ' }));

    expect(created.category).toBe('concert');
  });

  it('throws DuplicateEventCodeError when code already exists regardless of letter case', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    await service.createEvent(validInput({ code: 'EVT100' }));

    await expect(service.createEvent(validInput({ code: 'evt100' }))).rejects.toThrow(
      DuplicateEventCodeError
    );
  });

  test.each<[string, Record<string, unknown>]>([
    ['blank name', validInput({ name: '   ' })],
    ['name over 120 characters', validInput({ name: 'a'.repeat(121) })],
    ['blank venue', validInput({ venue: '   ' })],
    ['venue over 200 characters', validInput({ venue: 'v'.repeat(201) })],
    ['category outside the four allowed values', validInput({ category: 'festival' })],
    ['code shorter than 3 characters', validInput({ code: 'AB' })],
    ['code longer than 20 characters', validInput({ code: 'A'.repeat(21) })],
    ['code with spaces', validInput({ code: 'EVT 100' })],
    ['code with symbols', validInput({ code: 'EVT@100' })],
    ['negative priceCents', validInput({ priceCents: -1 })],
    ['decimal priceCents', validInput({ priceCents: 10.5 })],
    ['string priceCents', validInput({ priceCents: '2500' })],
    ['negative seatsAvailable', validInput({ seatsAvailable: -1 })],
    ['decimal seatsAvailable', validInput({ seatsAvailable: 5.5 })],
    ['string seatsAvailable', validInput({ seatsAvailable: '100' })],
    ['startsAt not a date', validInput({ startsAt: 'not-a-date' })],
    ['startsAt date-only', validInput({ startsAt: '2027-06-15' })],
    ['startsAt without a timezone', validInput({ startsAt: '2027-06-15T18:00:00' })],
    ['wrong type for code', validInput({ code: 123 })],
    ['wrong type for name', validInput({ name: 123 })],
    ['wrong type for venue', validInput({ venue: 123 })],
    ['wrong type for category', validInput({ category: 123 })],
    ['wrong type for startsAt', validInput({ startsAt: 123456 })],
    ['missing code', (() => { const i = validInput(); delete i.code; return i; })()],
    ['missing name', (() => { const i = validInput(); delete i.name; return i; })()],
    ['missing venue', (() => { const i = validInput(); delete i.venue; return i; })()],
    ['missing category', (() => { const i = validInput(); delete i.category; return i; })()],
    ['missing startsAt', (() => { const i = validInput(); delete i.startsAt; return i; })()],
    ['missing priceCents', (() => { const i = validInput(); delete i.priceCents; return i; })()],
    ['missing seatsAvailable', (() => { const i = validInput(); delete i.seatsAvailable; return i; })()],
  ])('throws ValidationError for %s', async (_label, invalidPayload) => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    await expect(service.createEvent(invalidPayload)).rejects.toThrow(ValidationError);
  });

  it('accepts priceCents 0 and seatsAvailable 0', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(
      validInput({ priceCents: 0, seatsAvailable: 0 })
    );

    expect(created.priceCents).toBe(0);
    expect(created.seatsAvailable).toBe(0);
  });

  it('accepts a startsAt in the past', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(
      validInput({ startsAt: '2020-01-01T10:00:00.000Z' })
    );

    expect(created.startsAt).toEqual(new Date('2020-01-01T10:00:00.000Z'));
  });

  it('stores startsAt with a +05:30 offset as the matching UTC instant', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(
      validInput({ startsAt: '2027-06-15T18:00:00+05:30' })
    );

    expect(created.startsAt).toEqual(new Date('2027-06-15T12:30:00.000Z'));
  });

  it('ignores id, deletedAt, and createdAt in the input', async () => {
    const repository = new InMemoryEventRepository();
    const service = new EventService(repository);

    const created = await service.createEvent(
      validInput({
        id: 999,
        deletedAt: '2026-01-01T00:00:00.000Z',
        createdAt: '2020-01-01T00:00:00.000Z',
      })
    );

    expect(created.id).toBe(1);
    expect(created).not.toHaveProperty('deletedAt');
    expect(repository.events[0].deletedAt).toBeNull();
    expect(created.createdAt).toEqual(new Date('2026-12-11T00:00:00.000Z'));
  });
});
