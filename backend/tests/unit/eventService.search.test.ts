import { ValidationError } from '../../src/errors/authErrors';
import {
  CreateEventData,
  EventRecord,
  EventRepository,
} from '../../src/repositories/eventRepository';
import { EventService } from '../../src/services/eventService';

function makeEventRecord(overrides: Partial<EventRecord> = {}): EventRecord {
  const now = new Date('2026-12-11T00:00:00.000Z');
  return {
    id: 1,
    code: 'EVT100',
    name: 'Summer Rock Concert',
    venue: 'National Stadium',
    category: 'concert',
    startsAt: new Date('2027-06-15T18:00:00.000Z'),
    priceCents: 2500,
    seatsAvailable: 100,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  };
}

function createSpyRepository(rows: EventRecord[] = []): EventRepository & {
  findMany: jest.Mock;
} {
  return {
    findByCode: jest.fn(async () => null),
    create: jest.fn(async (data: CreateEventData) => makeEventRecord(data)),
    findMany: jest.fn(async () => rows),
  } as EventRepository & { findMany: jest.Mock };
}

describe('EventService.searchEvents', () => {
  it('passes the parsed criteria to findMany', async () => {
    const repository = createSpyRepository([]);
    const service = new EventService(repository);

    await service.searchEvents({
      q: '  rock  ',
      category: 'CONCERT',
      from: '2027-06-01T00:00:00.000Z',
      to: '2027-06-30T23:59:59.000Z',
      minPrice: '1000',
      maxPrice: '5000',
    });

    expect(repository.findMany).toHaveBeenCalledTimes(1);
    expect(repository.findMany).toHaveBeenCalledWith({
      q: 'rock',
      category: 'concert',
      from: new Date('2027-06-01T00:00:00.000Z'),
      to: new Date('2027-06-30T23:59:59.000Z'),
      minPriceCents: 1000,
      maxPriceCents: 5000,
    });
  });

  it('does not call findMany when the query is invalid', async () => {
    const repository = createSpyRepository([]);
    const service = new EventService(repository);

    await expect(service.searchEvents({ category: 'invalid' })).rejects.toThrow(
      ValidationError
    );
    expect(repository.findMany).not.toHaveBeenCalled();
  });

  it('does not include deletedAt on returned events', async () => {
    const row = makeEventRecord({
      deletedAt: new Date('2026-12-11T01:00:00.000Z'),
    });
    const repository = createSpyRepository([row]);
    const service = new EventService(repository);

    const events = await service.searchEvents({});

    expect(events).toHaveLength(1);
    expect(events[0]).not.toHaveProperty('deletedAt');
  });
});
