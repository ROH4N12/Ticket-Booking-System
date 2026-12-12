import { describe, expect, it, test } from 'vitest';
import {
  formatDate,
  formatDateTime,
  localDayEndIso,
  localDayStartIso,
} from './dates';

describe('date helpers', () => {
  it('formats an instant in UTC with day, short month, year, and 12-hour time', () => {
    expect(formatDateTime('2026-12-18T20:00:00.000Z', 'UTC')).toBe(
      '18 Dec 2026, 8:00 PM'
    );
  });

  it('formats the same instant in Asia/Kolkata', () => {
    expect(formatDateTime('2026-12-18T20:00:00.000Z', 'Asia/Kolkata')).toBe(
      '19 Dec 2026, 1:30 AM'
    );
  });

  it('uses a two-digit day and unpadded hour', () => {
    expect(formatDateTime('2027-01-06T19:30:00.000Z', 'UTC')).toBe(
      '06 Jan 2027, 7:30 PM'
    );
  });

  it('formats midnight as 12:00 AM in UTC', () => {
    expect(formatDateTime('2027-01-06T00:00:00.000Z', 'UTC')).toBe(
      '06 Jan 2027, 12:00 AM'
    );
  });

  it('formats noon as 12:00 PM in UTC', () => {
    expect(formatDateTime('2027-01-06T12:00:00.000Z', 'UTC')).toBe(
      '06 Jan 2027, 12:00 PM'
    );
  });

  it('formats date-only string in UTC', () => {
    expect(formatDate('2026-12-18T20:00:00.000Z', 'UTC')).toBe('18 Dec 2026');
  });

  it('uses the process time zone (Asia/Kolkata in tests) when no time zone is passed', () => {
    expect(formatDateTime('2026-12-18T20:00:00.000Z')).toBe(
      '19 Dec 2026, 1:30 AM'
    );
  });

  it('converts a local date to the start of day in ISO UTC for Asia/Kolkata', () => {
    expect(localDayStartIso('2026-12-18')).toBe('2026-12-17T18:30:00.000Z');
  });

  it('converts a local date to the end of day in ISO UTC for Asia/Kolkata', () => {
    expect(localDayEndIso('2026-12-18')).toBe('2026-12-18T18:29:59.999Z');
  });

  test.each(['', 'abc', '18-12-2026', '2026-02-30', '2026-13-01'])(
    'localDayStartIso(%p) returns null for invalid date',
    (input) => {
      expect(localDayStartIso(input)).toBeNull();
    }
  );

  test.each(['', 'abc', '18-12-2026', '2026-02-30', '2026-13-01'])(
    'localDayEndIso(%p) returns null for invalid date',
    (input) => {
      expect(localDayEndIso(input)).toBeNull();
    }
  );
});
