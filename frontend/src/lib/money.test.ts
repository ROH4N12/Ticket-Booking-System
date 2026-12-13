import { describe, expect, it, test } from 'vitest';
import { dollarsToCents, formatPriceCents, totalCents } from './money';

describe('money helpers', () => {
  test.each([
    [8500, '₹85.00'],
    [0, '₹0.00'],
    [123450, '₹1,234.50'],
    [12345678, '₹1,23,456.78'],
    [5, '₹0.05'],
  ])('formatPriceCents(%i) returns %s', (cents, expected) => {
    expect(formatPriceCents(cents)).toBe(expected);
  });

  test.each([
    ['85', 8500],
    ['85.5', 8550],
    ['85.50', 8550],
    ['0', 0],
    [' 12 ', 1200],
  ])('dollarsToCents(%p) returns %i', (input, expected) => {
    expect(dollarsToCents(input)).toBe(expected);
  });

  test.each([
    '',
    'abc',
    '-1',
    '1.234',
    '1e3',
    '12,5',
    '$5',
    '₹5',
    'NaN',
  ])('dollarsToCents(%p) returns null for invalid input', (input) => {
    expect(dollarsToCents(input)).toBeNull();
  });

  it('totalCents multiplies unit price by ticket count', () => {
    expect(totalCents(8500, 2)).toBe(17000);
  });

  it('totalCents returns 0 for free events', () => {
    expect(totalCents(0, 5)).toBe(0);
  });
});
