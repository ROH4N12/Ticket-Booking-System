import { ValidationError } from '../../src/errors/authErrors';
import { EventStartedError } from '../../src/errors/bookingErrors';
import { EventNotFoundError } from '../../src/errors/eventErrors';
import {
  AddSeatsResult,
  EventRecord,
  EventRepository,
} from '../../src/repositories/eventRepository';
import { EventService } from '../../src/services/eventService';
import { FakeClock } from '../helpers/fakeClock';

function createSampleEventRecord(overrides: Partial<EventRecord> = {}): EventRecord {
  return {
    id: 10,
    code: 'EVT100',
    name: 'Summer Rock Concert',
    venue: 'National Stadium',
    category: 'concert',
    startsAt: new Date('2027-06-15T18:00:00.000Z'),
    priceCents: 2500,
    seatsAvailable: 60,
    createdAt: new Date('2026-12-01T10:00:00.000Z'),
    updatedAt: new Date('2026-12-01T10:00:00.000Z'),
    deletedAt: null,
    ...overrides,
  };
}

function createSpyRepository(
  addSeatsResult: AddSeatsResult = {
    outcome: 'added',
    event: createSampleEventRecord(),
  }
): EventRepository & { addSeats: jest.Mock } {
  return {
    findByCode: jest.fn(),
    create: jest.fn(),
    addSeats: jest.fn(async () => addSeatsResult),
  };
}

describe('EventService.addSeats', () => {
  const fixedNow = new Date('2027-06-01T12:00:00.000Z');
  const clock = new FakeClock(fixedNow);

  it('calls the repository with eventId, seats, and now from the Clock', async () => {
    const repo = createSpyRepository();
    const service = new EventService(repo, clock);

    await service.addSeats({ eventId: 10, seats: 20 });

    expect(repo.addSeats).toHaveBeenCalledTimes(1);
    expect(repo.addSeats).toHaveBeenCalledWith({
      eventId: 10,
      seats: 20,
      now: fixedNow,
    });
  });

  test.each<[string, unknown]>([
    ['zero', 0],
    ['negative integer', -1],
    ['decimal', 1.5],
    ['numeric string', '5'],
    ['null', null],
  ])('does not call the repository when seat count is %s', async (_label, seats) => {
    const repo = createSpyRepository();
    const service = new EventService(repo, clock);

    await expect(service.addSeats({ eventId: 10, seats })).rejects.toThrow(ValidationError);
    expect(repo.addSeats).not.toHaveBeenCalled();
  });

  test.each<[string, unknown]>([
    ['zero', 0],
    ['negative integer', -1],
    ['decimal', 1.5],
    ['non-numeric string', 'abc'],
  ])(
    'throws ValidationError and does not call repository for invalid eventId (%s)',
    async (_label, eventId) => {
      const repo = createSpyRepository();
      const service = new EventService(repo, clock);

      await expect(service.addSeats({ eventId, seats: 10 })).rejects.toThrow(ValidationError);
      expect(repo.addSeats).not.toHaveBeenCalled();
    }
  );

  it('throws EventNotFoundError when repository returns event_not_found', async () => {
    const repo = createSpyRepository({ outcome: 'event_not_found' });
    const service = new EventService(repo, clock);

    await expect(service.addSeats({ eventId: 999, seats: 10 })).rejects.toThrow(
      EventNotFoundError
    );
  });

  it('throws EventStartedError when repository returns event_started', async () => {
    const repo = createSpyRepository({ outcome: 'event_started' });
    const service = new EventService(repo, clock);

    await expect(service.addSeats({ eventId: 10, seats: 10 })).rejects.toThrow(
      EventStartedError
    );
  });

  it('throws ValidationError when repository returns seat_limit_exceeded', async () => {
    const repo = createSpyRepository({ outcome: 'seat_limit_exceeded' });
    const service = new EventService(repo, clock);

    await expect(service.addSeats({ eventId: 10, seats: 10 })).rejects.toThrow(ValidationError);
  });

  it('returns the public event representation without deletedAt when outcome is added', async () => {
    const repo = createSpyRepository({
      outcome: 'added',
      event: createSampleEventRecord({ deletedAt: null }),
    });
    const service = new EventService(repo, clock);

    const result = await service.addSeats({ eventId: 10, seats: 20 });

    expect(result).not.toHaveProperty('deletedAt');
    expect(result.seatsAvailable).toBe(60);
    expect(result.id).toBe(10);
  });
});
