import { describe, expect, it } from 'vitest';
import type { EventDto } from '../api/types';
import { eventsCountLabel, filterEvents } from './adminEventFilter';

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

const sampleEvents: EventDto[] = [
  makeEvent({
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
  }),
  makeEvent({
    id: 2,
    code: 'EVT102',
    name: 'Design Systems Summit',
    venue: 'Yerba Buena Center, San Francisco',
    category: 'conference',
  }),
  makeEvent({
    id: 3,
    code: 'EVT103',
    name: 'Pacific Open Finals',
    venue: 'Memorial Stadium, San Diego',
    category: 'sports',
  }),
];

describe('filterEvents', () => {
  it('returns all events in the same order for empty or whitespace-only query', () => {
    expect(filterEvents(sampleEvents, '')).toEqual(sampleEvents);
    expect(filterEvents(sampleEvents, '   \t  ')).toEqual(sampleEvents);
  });

  it('matches the event name ignoring letter case and part of a word', () => {
    const result = filterEvents(sampleEvents, 'symph');
    expect(result.map((e) => e.id)).toEqual([1]);
  });

  it('matches the venue and matches the event code', () => {
    expect(filterEvents(sampleEvents, 'san diego').map((e) => e.id)).toEqual([3]);
    expect(filterEvents(sampleEvents, 'evt102').map((e) => e.id)).toEqual([2]);
  });

  it('trims the query before matching', () => {
    expect(filterEvents(sampleEvents, '  summit  ').map((e) => e.id)).toEqual([2]);
  });

  it('matches regex-special characters literally without throwing', () => {
    const specialEvents = [
      makeEvent({ id: 10, code: 'SPC1', name: 'Jazz (Acoustic) [Live]. 100% Pure', venue: 'Hall A' }),
      makeEvent({ id: 11, code: 'SPC2', name: 'Classical Night', venue: 'Hall (B)' }),
      makeEvent({ id: 12, code: 'SPC3', name: 'Rock Show', venue: 'Arena C' }),
    ];

    expect(filterEvents(specialEvents, '(').map((e) => e.id)).toEqual([10, 11]);
    expect(filterEvents(specialEvents, '[').map((e) => e.id)).toEqual([10]);
    expect(filterEvents(specialEvents, '.').map((e) => e.id)).toEqual([10]);
    expect(filterEvents(specialEvents, '%').map((e) => e.id)).toEqual([10]);
  });

  it('preserves the original order of events', () => {
    const ordered = [
      makeEvent({ id: 30, code: 'A1', name: 'Concert C', venue: 'San Jose' }),
      makeEvent({ id: 10, code: 'A2', name: 'Concert A', venue: 'San Francisco' }),
      makeEvent({ id: 20, code: 'A3', name: 'Concert B', venue: 'San Diego' }),
    ];

    expect(filterEvents(ordered, 'san').map((e) => e.id)).toEqual([30, 10, 20]);
  });
});

describe('eventsCountLabel', () => {
  it('formats total and filtered event counts with singular and plural grammar', () => {
    expect(eventsCountLabel(6, 6, false)).toBe('6 events');
    expect(eventsCountLabel(1, 1, false)).toBe('1 event');
    expect(eventsCountLabel(0, 0, false)).toBe('0 events');
    expect(eventsCountLabel(6, 2, true)).toBe('2 of 6 events');
    expect(eventsCountLabel(6, 1, true)).toBe('1 of 6 events');
    expect(eventsCountLabel(6, 0, true)).toBe('0 of 6 events');
  });
});
