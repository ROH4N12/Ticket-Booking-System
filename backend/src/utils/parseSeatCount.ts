import { ValidationError } from '../errors/authErrors';

export function parseSeatCount(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < 1) {
    throw new ValidationError('seats must be a positive whole number');
  }
  return raw;
}
