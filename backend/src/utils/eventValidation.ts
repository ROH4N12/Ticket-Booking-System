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

export type ValidatedUpdateEventInput = Partial<
  Omit<ValidatedCreateEventInput, 'seatsAvailable'>
>;

const EVENT_CODE_REGEX = /^[A-Z0-9]{3,20}$/;
const ISO_DATETIME_WITH_TZ_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function assertPlainObject(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new ValidationError('Request body must be a JSON object');
  }
  return raw as Record<string, unknown>;
}

function parseCode(value: unknown): string {
  if (typeof value !== 'string') {
    throw new ValidationError('code must be a string');
  }
  const code = value.trim().toUpperCase();
  if (!EVENT_CODE_REGEX.test(code)) {
    throw new ValidationError('code must be 3 to 20 alphanumeric characters');
  }
  return code;
}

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

function parseCategory(value: unknown): EventCategory {
  if (typeof value !== 'string') {
    throw new ValidationError('category must be a string');
  }
  const category = value.trim().toLowerCase() as EventCategory;
  if (!EVENT_CATEGORIES.includes(category)) {
    throw new ValidationError(
      `category must be one of: ${EVENT_CATEGORIES.join(', ')}`
    );
  }
  return category;
}

function parseStartsAt(value: unknown): Date {
  if (typeof value !== 'string' || !ISO_DATETIME_WITH_TZ_REGEX.test(value)) {
    throw new ValidationError('startsAt must be an ISO-8601 datetime with timezone');
  }
  const startsAt = new Date(value);
  if (Number.isNaN(startsAt.getTime())) {
    throw new ValidationError('startsAt must be a valid datetime');
  }
  return startsAt;
}

function parseNonNegativeInt(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new ValidationError(`${field} must be a non-negative integer`);
  }
  return value;
}

export function parsePositiveIntId(rawId: unknown, label = 'id'): number {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    throw new ValidationError(`${label} must be a positive integer`);
  }
  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new ValidationError(`${label} must be a positive integer`);
  }
  return parsed;
}

export function validateCreateEventInput(raw: unknown): ValidatedCreateEventInput {
  const body = assertPlainObject(raw);

  return {
    code: parseCode(body.code),
    name: parseNonEmptyString(body.name, 'name', 120),
    venue: parseNonEmptyString(body.venue, 'venue', 200),
    category: parseCategory(body.category),
    startsAt: parseStartsAt(body.startsAt),
    priceCents: parseNonNegativeInt(body.priceCents, 'priceCents'),
    seatsAvailable: parseNonNegativeInt(body.seatsAvailable, 'seatsAvailable'),
  };
}

export function validateUpdateEventInput(raw: unknown): ValidatedUpdateEventInput {
  const body = assertPlainObject(raw);

  if (body.seatsAvailable !== undefined) {
    throw new ValidationError(
      'seatsAvailable cannot be updated here; use the add-seats endpoint'
    );
  }

  const patch: ValidatedUpdateEventInput = {};

  if (body.code !== undefined) patch.code = parseCode(body.code);
  if (body.name !== undefined) patch.name = parseNonEmptyString(body.name, 'name', 120);
  if (body.venue !== undefined) patch.venue = parseNonEmptyString(body.venue, 'venue', 200);
  if (body.category !== undefined) patch.category = parseCategory(body.category);
  if (body.startsAt !== undefined) patch.startsAt = parseStartsAt(body.startsAt);
  if (body.priceCents !== undefined) {
    patch.priceCents = parseNonNegativeInt(body.priceCents, 'priceCents');
  }

  if (Object.keys(patch).length === 0) {
    throw new ValidationError('At least one updatable field is required');
  }

  return patch;
}
