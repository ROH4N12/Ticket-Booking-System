import { describe, expect, it, test } from 'vitest';
import { CATEGORIES, categoryLabel } from './categories';

describe('categories helpers', () => {
  it('lists concert, conference, sports, theatre in order', () => {
    expect(CATEGORIES).toEqual(['concert', 'conference', 'sports', 'theatre']);
  });

  test.each([
    ['concert', 'Concert'],
    ['conference', 'Conference'],
    ['sports', 'Sports'],
    ['theatre', 'Theatre'],
  ] as const)('categoryLabel(%s) returns %s', (category, expected) => {
    expect(categoryLabel(category)).toBe(expected);
  });
});
