import { ValidationError } from '../errors/authErrors';

export function parseTicketCount(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < 1) {
    throw new ValidationError('tickets must be a positive whole number');
  }
  return raw;
}
