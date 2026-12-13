import { describe, expect, it, test } from 'vitest';
import { currentSeatsLabel, parseSeatsToAdd } from './seatsToAdd';

describe('parseSeatsToAdd', () => {
  it('accepts valid whole numbers with optional surrounding whitespace', () => {
    expect(parseSeatsToAdd('50', 18)).toEqual({ ok: true, value: 50 });
    expect(parseSeatsToAdd(' 50 ', 18)).toEqual({ ok: true, value: 50 });
  });

  test.each(['', '0', '-1', '1.5', 'abc', '1e2', '+5'])(
    'rejects invalid seat count %p',
    (raw) => {
      expect(parseSeatsToAdd(raw, 18)).toEqual({
        ok: false,
        message: 'Enter a whole number of at least 1',
      });
    }
  );

  it('rejects values that would exceed 2147483647 total seats and accepts reaching it exactly', () => {
    expect(parseSeatsToAdd('10', 2147483640)).toEqual({
      ok: false,
      message: 'That would exceed the maximum of 2,147,483,647 seats',
    });
    expect(parseSeatsToAdd('7', 2147483640)).toEqual({ ok: true, value: 7 });
  });
});

describe('currentSeatsLabel', () => {
  it('formats singular and plural current seat counts', () => {
    expect(currentSeatsLabel(0)).toBe('Currently 0 seats available.');
    expect(currentSeatsLabel(1)).toBe('Currently 1 seat available.');
  });
});
