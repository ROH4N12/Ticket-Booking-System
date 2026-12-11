import { ValidationError } from '../errors/authErrors';

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface ValidatedCreateEventInput {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  priceCents: number;
  seatsAvailable: number;
}

const EVENT_CODE_REGEX = /^[A-Z0-9]{3,20}$/;
const ISO_DATETIME_WITH_TZ_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function parseNonEmptyString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string') {
    throw new ValidationError(`${field} must be a string`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new ValidationError(`${field} is required`);
  }
  if (trimmed.length > maxLength) {
    throw new ValidationError(`${field} must be at most ${maxLength} characters`);
  }
  return trimmed;
}

function parseNonNegativeInt(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new ValidationError(`${field} must be a non-negative integer`);
  }
  return value;
}

export function validateCreateEventInput(raw: unknown): ValidatedCreateEventInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new ValidationError('Request body must be a JSON object');
  }

  const body = raw as Record<string, unknown>;

  if (typeof body.code !== 'string') {
    throw new ValidationError('code must be a string');
  }
  const code = body.code.trim().toUpperCase();
  if (!EVENT_CODE_REGEX.test(code)) {
    throw new ValidationError('code must be 3 to 20 alphanumeric characters');
  }

  const name = parseNonEmptyString(body.name, 'name', 120);
  const venue = parseNonEmptyString(body.venue, 'venue', 200);

  if (typeof body.category !== 'string') {
    throw new ValidationError('category must be a string');
  }
  const category = body.category.trim().toLowerCase() as EventCategory;
  if (!EVENT_CATEGORIES.includes(category)) {
    throw new ValidationError(
      `category must be one of: ${EVENT_CATEGORIES.join(', ')}`
    );
  }

  if (typeof body.startsAt !== 'string' || !ISO_DATETIME_WITH_TZ_REGEX.test(body.startsAt)) {
    throw new ValidationError('startsAt must be an ISO-8601 datetime with timezone');
  }
  const startsAt = new Date(body.startsAt);
  if (Number.isNaN(startsAt.getTime())) {
    throw new ValidationError('startsAt must be a valid datetime');
  }

  const priceCents = parseNonNegativeInt(body.priceCents, 'priceCents');
  const seatsAvailable = parseNonNegativeInt(body.seatsAvailable, 'seatsAvailable');

  return {
    code,
    name,
    venue,
    category,
    startsAt,
    priceCents,
    seatsAvailable,
  };
}
