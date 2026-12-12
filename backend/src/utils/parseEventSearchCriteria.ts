import { ValidationError } from '../errors/authErrors';
import { EventSearchCriteria } from '../repositories/eventRepository';
import { EVENT_CATEGORIES, EventCategory } from './eventValidation';

const ISO_DATETIME_WITH_TZ_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function getSingleStringParam(
  query: Record<string, unknown>,
  key: string
): string | undefined {
  const value = query[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    throw new ValidationError(`${key} must be a single string value`);
  }
  return value;
}

function parseIsoDateTime(raw: string, field: string): Date {
  if (!ISO_DATETIME_WITH_TZ_REGEX.test(raw)) {
    throw new ValidationError(`${field} must be an ISO-8601 datetime with timezone`);
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError(`${field} must be a valid datetime`);
  }
  return date;
}

function parseNonNegativeIntParam(raw: string, field: string): number {
  if (!/^\d+$/.test(raw)) {
    throw new ValidationError(`${field} must be a non-negative integer`);
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed)) {
    throw new ValidationError(`${field} must be a non-negative integer`);
  }
  return parsed;
}

export function parseEventSearchCriteria(rawQuery: unknown): EventSearchCriteria {
  if (!rawQuery || typeof rawQuery !== 'object' || Array.isArray(rawQuery)) {
    throw new ValidationError('Query parameters must be an object');
  }

  const query = rawQuery as Record<string, unknown>;
  const criteria: EventSearchCriteria = {};

  const rawQ = getSingleStringParam(query, 'q');
  if (rawQ !== undefined) {
    const trimmedQ = rawQ.trim();
    if (trimmedQ.length > 0) {
      criteria.q = trimmedQ;
    }
  }

  const rawCategory = getSingleStringParam(query, 'category');
  if (rawCategory !== undefined) {
    const normalizedCategory = rawCategory.trim().toLowerCase() as EventCategory;
    if (!EVENT_CATEGORIES.includes(normalizedCategory)) {
      throw new ValidationError(
        `category must be one of: ${EVENT_CATEGORIES.join(', ')}`
      );
    }
    criteria.category = normalizedCategory;
  }

  const rawFrom = getSingleStringParam(query, 'from');
  if (rawFrom !== undefined) {
    criteria.from = parseIsoDateTime(rawFrom, 'from');
  }

  const rawTo = getSingleStringParam(query, 'to');
  if (rawTo !== undefined) {
    criteria.to = parseIsoDateTime(rawTo, 'to');
  }

  if (criteria.from && criteria.to && criteria.from.getTime() > criteria.to.getTime()) {
    throw new ValidationError('from must not be after to');
  }

  const rawMinPrice = getSingleStringParam(query, 'minPrice');
  if (rawMinPrice !== undefined) {
    criteria.minPriceCents = parseNonNegativeIntParam(rawMinPrice, 'minPrice');
  }

  const rawMaxPrice = getSingleStringParam(query, 'maxPrice');
  if (rawMaxPrice !== undefined) {
    criteria.maxPriceCents = parseNonNegativeIntParam(rawMaxPrice, 'maxPrice');
  }

  if (
    criteria.minPriceCents !== undefined &&
    criteria.maxPriceCents !== undefined &&
    criteria.minPriceCents > criteria.maxPriceCents
  ) {
    throw new ValidationError('minPrice must not exceed maxPrice');
  }

  return criteria;
}
