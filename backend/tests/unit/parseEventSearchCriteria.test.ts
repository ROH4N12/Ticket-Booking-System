import { ValidationError } from '../../src/errors/authErrors';
import { parseEventSearchCriteria } from '../../src/utils/parseEventSearchCriteria';

describe('parseEventSearchCriteria', () => {
  it('returns an empty criteria object for an empty query', () => {
    expect(parseEventSearchCriteria({})).toEqual({});
  });

  it('trims q', () => {
    expect(parseEventSearchCriteria({ q: '  rock concert  ' })).toEqual({
      q: 'rock concert',
    });
  });

  it('ignores a blank q containing only spaces', () => {
    expect(parseEventSearchCriteria({ q: '   ' })).toEqual({});
  });

  it('lowercases category', () => {
    expect(parseEventSearchCriteria({ category: '  CONCERT  ' })).toEqual({
      category: 'concert',
    });
  });

  it('parses from and to as Date instants including +05:30 offset', () => {
    const result = parseEventSearchCriteria({
      from: '2027-06-15T18:00:00+05:30',
      to: '2027-06-16T23:59:59.000Z',
    });

    expect(result).toEqual({
      from: new Date('2027-06-15T12:30:00.000Z'),
      to: new Date('2027-06-16T23:59:59.000Z'),
    });
  });

  it('parses minPrice and maxPrice as integers', () => {
    expect(parseEventSearchCriteria({ minPrice: '0', maxPrice: '5000' })).toEqual({
      minPriceCents: 0,
      maxPriceCents: 5000,
    });
  });

  it('ignores unknown parameters', () => {
    expect(
      parseEventSearchCriteria({ q: 'jazz', sort: 'desc', page: '2' })
    ).toEqual({ q: 'jazz' });
  });

  it('accepts minPrice equal to maxPrice', () => {
    expect(parseEventSearchCriteria({ minPrice: '2500', maxPrice: '2500' })).toEqual({
      minPriceCents: 2500,
      maxPriceCents: 2500,
    });
  });

  it('accepts from equal to to', () => {
    const instant = '2027-06-15T18:00:00.000Z';
    expect(parseEventSearchCriteria({ from: instant, to: instant })).toEqual({
      from: new Date(instant),
      to: new Date(instant),
    });
  });

  test.each<[string, Record<string, unknown>]>([
    ['category outside the four allowed values', { category: 'festival' }],
    ['from not a date', { from: 'not-a-date' }],
    ['from date-only without time and timezone', { from: '2027-06-15' }],
    ['to not a date', { to: 'not-a-date' }],
    ['to date-only without time and timezone', { to: '2027-06-15' }],
    ['minPrice negative', { minPrice: '-1' }],
    ['minPrice decimal', { minPrice: '10.5' }],
    ['minPrice "abc"', { minPrice: 'abc' }],
    ['minPrice empty string', { minPrice: '' }],
    ['maxPrice negative', { maxPrice: '-1' }],
    ['maxPrice decimal', { maxPrice: '10.5' }],
    ['maxPrice "abc"', { maxPrice: 'abc' }],
    ['maxPrice empty string', { maxPrice: '' }],
    ['minPrice greater than maxPrice', { minPrice: '5000', maxPrice: '2000' }],
    ['from after to', { from: '2027-06-16T00:00:00.000Z', to: '2027-06-15T00:00:00.000Z' }],
    ['repeated parameter (q given twice)', { q: ['rock', 'jazz'] }],
  ])('throws ValidationError for %s', (_label, rawQuery) => {
    expect(() => parseEventSearchCriteria(rawQuery)).toThrow(ValidationError);
  });
});
