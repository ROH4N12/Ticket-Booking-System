import { ValidationError } from '../../src/errors/authErrors';
import { parseTicketCount } from '../../src/utils/parseTicketCount';

describe('parseTicketCount', () => {
  test.each([1, 2, 10])('accepts valid whole-number ticket count %p', (value) => {
    expect(parseTicketCount(value)).toBe(value);
  });

  test.each<[string, unknown]>([
    ['zero', 0],
    ['negative integer', -1],
    ['decimal', 1.5],
    ['numeric string', '2'],
    ['non-numeric string', 'abc'],
    ['empty string', ''],
    ['null', null],
    ['undefined', undefined],
    ['boolean true', true],
    ['empty array', []],
    ['empty object', {}],
    ['array with number', [2]],
    ['above MAX_SAFE_INTEGER', Number.MAX_SAFE_INTEGER + 1],
  ])('throws ValidationError for %s', (_label, raw) => {
    expect(() => parseTicketCount(raw)).toThrow(ValidationError);
  });
});
