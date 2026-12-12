import { ValidationError } from '../../src/errors/authErrors';
import { parseSeatCount } from '../../src/utils/parseSeatCount';

describe('parseSeatCount', () => {
  test.each([1, 50])('accepts valid whole-number seat count %p', (value) => {
    expect(parseSeatCount(value)).toBe(value);
  });

  test.each<[string, unknown]>([
    ['zero', 0],
    ['negative integer', -1],
    ['decimal', 1.5],
    ['numeric string', '5'],
    ['non-numeric string', 'abc'],
    ['empty string', ''],
    ['null', null],
    ['undefined', undefined],
    ['boolean true', true],
    ['empty array', []],
    ['empty object', {}],
    ['array with number', [5]],
    ['above MAX_SAFE_INTEGER', Number.MAX_SAFE_INTEGER + 1],
  ])('throws ValidationError for %s', (_label, raw) => {
    expect(() => parseSeatCount(raw)).toThrow(ValidationError);
  });
});
