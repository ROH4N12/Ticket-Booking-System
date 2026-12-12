import { describe, expect, it, test } from 'vitest';
import {
  countActiveFilters,
  EMPTY_FILTERS,
  filtersFromSearchParams,
  filtersToSearchParams,
  hasActiveFilters,
  toApiSearchParams,
  validateFilters,
  type EventFilters,
} from './eventFilters';

describe('eventFilters', () => {
  describe('filtersFromSearchParams', () => {
    it('returns EMPTY_FILTERS for empty search params', () => {
      expect(filtersFromSearchParams(new URLSearchParams())).toEqual(EMPTY_FILTERS);
    });

    it('reads q, category, from, to, min, and max', () => {
      const params = new URLSearchParams(
        'q=jazz&category=concert&from=2026-12-18&to=2026-12-20&min=10&max=100'
      );

      expect(filtersFromSearchParams(params)).toEqual({
        q: 'jazz',
        category: 'concert',
        from: '2026-12-18',
        to: '2026-12-20',
        min: '10',
        max: '100',
      });
    });

    it('trims q', () => {
      const params = new URLSearchParams('q=  jazz night  ');
      expect(filtersFromSearchParams(params).q).toBe('jazz night');
    });

    it('lowercases category and turns unknown category into empty string', () => {
      expect(
        filtersFromSearchParams(new URLSearchParams('category=Concert')).category
      ).toBe('concert');
      expect(
        filtersFromSearchParams(new URLSearchParams('category=opera')).category
      ).toBe('');
    });

    test.each(['abc', '18-12-2026', '2026-02-30', '2026-13-01'])(
      'turns invalid date %p into empty string',
      (badDate) => {
        const params = new URLSearchParams({ from: badDate, to: badDate });
        const filters = filtersFromSearchParams(params);
        expect(filters.from).toBe('');
        expect(filters.to).toBe('');
      }
    );

    test.each(['abc', '-1', '1.234', '1e3'])(
      'turns invalid price %p into empty string',
      (badPrice) => {
        const params = new URLSearchParams({ min: badPrice, max: badPrice });
        const filters = filtersFromSearchParams(params);
        expect(filters.min).toBe('');
        expect(filters.max).toBe('');
      }
    );

    it('ignores unknown parameters', () => {
      const params = new URLSearchParams('foo=bar&page=2&q=jazz');
      expect(filtersFromSearchParams(params)).toEqual({
        ...EMPTY_FILTERS,
        q: 'jazz',
      });
    });

    it('uses the first value for a repeated parameter', () => {
      const params = new URLSearchParams('q=first&q=second&category=sports&category=concert');
      const filters = filtersFromSearchParams(params);
      expect(filters.q).toBe('first');
      expect(filters.category).toBe('sports');
    });

    it('keeps a valid decimal price such as "85.5"', () => {
      const params = new URLSearchParams('min=85.5&max=120.25');
      const filters = filtersFromSearchParams(params);
      expect(filters.min).toBe('85.5');
      expect(filters.max).toBe('120.25');
    });
  });

  describe('filtersToSearchParams', () => {
    it('returns an empty query string for EMPTY_FILTERS', () => {
      expect(filtersToSearchParams(EMPTY_FILTERS).toString()).toBe('');
    });

    it('includes only non-empty values, trims q, and omits whitespace-only q', () => {
      const withSpaces = filtersToSearchParams({
        ...EMPTY_FILTERS,
        q: '   ',
        category: 'theatre',
      });
      expect(withSpaces.toString()).toBe('category=theatre');

      const withTrimmedQ = filtersToSearchParams({
        ...EMPTY_FILTERS,
        q: '  hamlet  ',
      });
      expect(withTrimmedQ.toString()).toBe('q=hamlet');
    });

    it('orders parameters as q, category, from, to, min, max', () => {
      const params = filtersToSearchParams({
        q: 'jazz',
        category: 'concert',
        from: '2026-12-18',
        to: '2026-12-20',
        min: '20',
        max: '100',
      });
      expect(Array.from(params.keys())).toEqual([
        'q',
        'category',
        'from',
        'to',
        'min',
        'max',
      ]);
    });

    it('round-trips a full set of valid values through filtersFromSearchParams', () => {
      const original: EventFilters = {
        q: 'symphony',
        category: 'concert',
        from: '2026-12-18',
        to: '2026-12-31',
        min: '25.50',
        max: '150',
      };
      const params = filtersToSearchParams(original);
      expect(filtersFromSearchParams(params)).toEqual(original);
    });

    test.each(['rock & roll', '50%'])(
      'preserves special characters (%p) across round trip',
      (q) => {
        const params = filtersToSearchParams({ ...EMPTY_FILTERS, q });
        expect(filtersFromSearchParams(params).q).toBe(q);
      }
    );
  });

  describe('validateFilters', () => {
    it('returns an empty object for empty and fully valid filters', () => {
      expect(validateFilters(EMPTY_FILTERS)).toEqual({});
      expect(
        validateFilters({
          q: 'jazz',
          category: 'concert',
          from: '2026-12-18',
          to: '2026-12-20',
          min: '10',
          max: '50',
        })
      ).toEqual({});
    });

    test.each(['abc', '-1', '1.234', '1e3'])(
      'returns min error "Enter a valid amount" for invalid min %p',
      (badMin) => {
        expect(validateFilters({ ...EMPTY_FILTERS, min: badMin })).toEqual({
          min: 'Enter a valid amount',
        });
      }
    );

    it('returns no error when min is empty string', () => {
      expect(validateFilters({ ...EMPTY_FILTERS, min: '' })).toEqual({});
    });

    test.each(['abc', '-1', '1.234', '1e3'])(
      'returns max error "Enter a valid amount" for invalid max %p',
      (badMax) => {
        expect(validateFilters({ ...EMPTY_FILTERS, max: badMax })).toEqual({
          max: 'Enter a valid amount',
        });
      }
    );

    test.each(['abc', '18-12-2026', '2026-02-30', '2026-13-01'])(
      'returns from/to "Enter a valid date" for invalid date %p',
      (badDate) => {
        expect(validateFilters({ ...EMPTY_FILTERS, from: badDate })).toEqual({
          from: 'Enter a valid date',
        });
        expect(validateFilters({ ...EMPTY_FILTERS, to: badDate })).toEqual({
          to: 'Enter a valid date',
        });
      }
    );

    it('returns max error when min is greater than max', () => {
      expect(
        validateFilters({ ...EMPTY_FILTERS, min: '100', max: '50' })
      ).toEqual({
        max: 'Maximum price must be at least the minimum',
      });
    });

    it('returns no error when min equals max', () => {
      expect(
        validateFilters({ ...EMPTY_FILTERS, min: '50', max: '50' })
      ).toEqual({});
    });

    it('returns to error when from is after to', () => {
      expect(
        validateFilters({
          ...EMPTY_FILTERS,
          from: '2026-12-20',
          to: '2026-12-18',
        })
      ).toEqual({
        to: 'End date must be on or after the start date',
      });
    });

    it('returns no error when from equals to', () => {
      expect(
        validateFilters({
          ...EMPTY_FILTERS,
          from: '2026-12-18',
          to: '2026-12-18',
        })
      ).toEqual({});
    });

    it('never errors for a single bound without the other', () => {
      expect(validateFilters({ ...EMPTY_FILTERS, min: '50' })).toEqual({});
      expect(validateFilters({ ...EMPTY_FILTERS, max: '50' })).toEqual({});
      expect(validateFilters({ ...EMPTY_FILTERS, from: '2026-12-18' })).toEqual({});
      expect(validateFilters({ ...EMPTY_FILTERS, to: '2026-12-18' })).toEqual({});
    });

    it('reports several problems together', () => {
      expect(
        validateFilters({
          ...EMPTY_FILTERS,
          from: 'bad',
          to: '2026-02-30',
          min: '-1',
          max: 'abc',
        })
      ).toEqual({
        from: 'Enter a valid date',
        to: 'Enter a valid date',
        min: 'Enter a valid amount',
        max: 'Enter a valid amount',
      });
    });
  });

  describe('toApiSearchParams', () => {
    it('returns null for EMPTY_FILTERS', () => {
      expect(toApiSearchParams(EMPTY_FILTERS)).toBeNull();
    });

    it('returns { q } with trimmed value when only q is set', () => {
      expect(toApiSearchParams({ ...EMPTY_FILTERS, q: '  jazz  ' })).toEqual({
        q: 'jazz',
      });
    });

    it('returns { category } when only category is set', () => {
      expect(
        toApiSearchParams({ ...EMPTY_FILTERS, category: 'conference' })
      ).toEqual({
        category: 'conference',
      });
    });

    it('converts local from and to dates into Asia/Kolkata day boundary UTC ISOs', () => {
      expect(
        toApiSearchParams({
          ...EMPTY_FILTERS,
          from: '2026-12-18',
          to: '2026-12-18',
        })
      ).toEqual({
        from: '2026-12-17T18:30:00.000Z',
        to: '2026-12-18T18:29:59.999Z',
      });
    });

    it('converts min "85.50" to 8550 and max "100" to 10000 in client param keys', () => {
      expect(
        toApiSearchParams({
          ...EMPTY_FILTERS,
          min: '85.50',
          max: '100',
        })
      ).toEqual({
        minPrice: 8550,
        maxPrice: 10000,
      });
    });

    it('returns all keys when all filters are set', () => {
      expect(
        toApiSearchParams({
          q: 'symphony',
          category: 'concert',
          from: '2026-12-18',
          to: '2026-12-18',
          min: '10',
          max: '200',
        })
      ).toEqual({
        q: 'symphony',
        category: 'concert',
        from: '2026-12-17T18:30:00.000Z',
        to: '2026-12-18T18:29:59.999Z',
        minPrice: 1000,
        maxPrice: 20000,
      });
    });

    it('returns null when only whitespace q is set', () => {
      expect(toApiSearchParams({ ...EMPTY_FILTERS, q: '   ' })).toBeNull();
    });
  });

  describe('hasActiveFilters and countActiveFilters', () => {
    it('hasActiveFilters is false for EMPTY_FILTERS and whitespace-only q, and true for each single field', () => {
      expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
      expect(hasActiveFilters({ ...EMPTY_FILTERS, q: '   ' })).toBe(false);
      expect(hasActiveFilters({ ...EMPTY_FILTERS, q: 'jazz' })).toBe(true);
      expect(hasActiveFilters({ ...EMPTY_FILTERS, category: 'concert' })).toBe(true);
      expect(hasActiveFilters({ ...EMPTY_FILTERS, from: '2026-12-18' })).toBe(true);
      expect(hasActiveFilters({ ...EMPTY_FILTERS, to: '2026-12-18' })).toBe(true);
      expect(hasActiveFilters({ ...EMPTY_FILTERS, min: '10' })).toBe(true);
      expect(hasActiveFilters({ ...EMPTY_FILTERS, max: '50' })).toBe(true);
    });

    it('countActiveFilters returns the number of non-empty fields', () => {
      expect(countActiveFilters(EMPTY_FILTERS)).toBe(0);
      expect(countActiveFilters({ ...EMPTY_FILTERS, q: '   ', min: '10' })).toBe(1);
      expect(
        countActiveFilters({
          q: 'jazz',
          category: 'concert',
          from: '2026-12-18',
          to: '',
          min: '10',
          max: '50',
        })
      ).toBe(5);
    });
  });
});
