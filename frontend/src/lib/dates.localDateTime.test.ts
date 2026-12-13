import { describe, expect, it, test } from 'vitest';
import { isoToLocalDateTimeInput, localDateTimeToIso } from './dates';

describe('localDateTimeToIso', () => {
  it('converts a local YYYY-MM-DDTHH:mm string in Asia/Kolkata to UTC ISO', () => {
    expect(localDateTimeToIso('2026-12-18T20:00')).toBe(
      '2026-12-18T14:30:00.000Z'
    );
  });

  test.each([
    '',
    'abc',
    '2026-12-18',
    '2026-12-18T25:00',
    '2026-02-30T10:00',
    '2026-12-18 20:00',
    '2026-12-18T20:00:30',
    '2026-12-18T20:00:00Z',
  ])('returns null for invalid local datetime %p', (raw) => {
    expect(localDateTimeToIso(raw)).toBeNull();
  });
});

describe('isoToLocalDateTimeInput', () => {
  it('converts an ISO UTC instant to a local YYYY-MM-DDTHH:mm string', () => {
    expect(isoToLocalDateTimeInput('2026-12-18T14:30:00.000Z')).toBe(
      '2026-12-18T20:00'
    );
  });

  it('round-trips through localDateTimeToIso to the same instant', () => {
    const iso = '2027-01-06T19:30:00.000Z';
    const localInput = isoToLocalDateTimeInput(iso);
    expect(localDateTimeToIso(localInput)).toBe(iso);
  });

  it('returns an empty string for an invalid ISO string', () => {
    expect(isoToLocalDateTimeInput('not-a-date')).toBe('');
    expect(isoToLocalDateTimeInput('')).toBe('');
  });
});
