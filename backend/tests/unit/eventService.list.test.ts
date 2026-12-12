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

describe('EventService.listEvents', () => {
  it('calls findMany with an empty criteria object', async () => {
    const repository = createSpyRepository([]);
    const service = new EventService(repository);

    await service.listEvents();

    expect(repository.findMany).toHaveBeenCalledTimes(1);
    expect(repository.findMany).toHaveBeenCalledWith({});
  });

  it('returns an empty array when the repository returns none', async () => {
    const repository = createSpyRepository([]);
    const service = new EventService(repository);

    const events = await service.listEvents();

    expect(events).toEqual([]);
  });

  it('does not include deletedAt on returned events even if the repository row has it', async () => {
    const rowWithDeletedAt = makeEventRecord({
      id: 5,
      deletedAt: new Date('2026-12-11T01:00:00.000Z'),
    });
    const repository = createSpyRepository([rowWithDeletedAt]);
    const service = new EventService(repository);

    const events = await service.listEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).not.toHaveProperty('deletedAt');
  });

  it('preserves the order returned by the repository', async () => {
    const first = makeEventRecord({
      id: 2,
      code: 'EVT200',
      startsAt: new Date('2027-05-01T10:00:00.000Z'),
    });
    const second = makeEventRecord({
      id: 1,
      code: 'EVT100',
      startsAt: new Date('2027-06-01T10:00:00.000Z'),
    });
    const repository = createSpyRepository([first, second]);
    const service = new EventService(repository);

    const events = await service.listEvents();

    expect(events.map((event) => event.id)).toEqual([2, 1]);
  });
});
