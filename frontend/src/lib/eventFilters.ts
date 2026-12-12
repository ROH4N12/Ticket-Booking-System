import type { Category, EventSearchParams } from '../api/types';
import { CATEGORIES } from './categories';
import { localDayEndIso, localDayStartIso } from './dates';
import { dollarsToCents } from './money';

export interface EventFilters {
  q: string;
  category: Category | '';
  from: string;
  to: string;
  min: string;
  max: string;
}

export interface FilterErrors {
  from?: string;
  to?: string;
  min?: string;
  max?: string;
}

export const EMPTY_FILTERS: EventFilters = {
  q: '',
  category: '',
  from: '',
  to: '',
  min: '',
  max: '',
};

function parseCategory(raw: string | null): Category | '' {
  const normalized = (raw ?? '').trim().toLowerCase();
  return CATEGORIES.includes(normalized as Category)
    ? (normalized as Category)
    : '';
}

/** Parse and sanitize URLSearchParams into EventFilters, ignoring invalid values. */
export function filtersFromSearchParams(params: URLSearchParams): EventFilters {
  const q = (params.get('q') ?? '').trim();
  const category = parseCategory(params.get('category'));
  const rawFrom = (params.get('from') ?? '').trim();
  const rawTo = (params.get('to') ?? '').trim();
  const rawMin = (params.get('min') ?? '').trim();
  const rawMax = (params.get('max') ?? '').trim();

  return {
    q,
    category,
    from: rawFrom && localDayStartIso(rawFrom) ? rawFrom : '',
    to: rawTo && localDayEndIso(rawTo) ? rawTo : '',
    min: rawMin && dollarsToCents(rawMin) !== null ? rawMin : '',
    max: rawMax && dollarsToCents(rawMax) !== null ? rawMax : '',
  };
}

/** Serialize non-empty EventFilters into URLSearchParams in canonical key order. */
export function filtersToSearchParams(filters: EventFilters): URLSearchParams {
  const params = new URLSearchParams();
  const trimmedQ = filters.q.trim();

  if (trimmedQ) params.set('q', trimmedQ);
  if (filters.category) params.set('category', filters.category);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.min) params.set('min', filters.min);
  if (filters.max) params.set('max', filters.max);

  return params;
}

/** Validate filter dates and dollar amounts without duplicating parsing logic. */
export function validateFilters(filters: EventFilters): FilterErrors {
  const errors: FilterErrors = {};
  const fromIso = filters.from ? localDayStartIso(filters.from) : null;
  const toIso = filters.to ? localDayEndIso(filters.to) : null;

  if (filters.from && !fromIso) {
    errors.from = 'Enter a valid date';
  }
  if (filters.to && !toIso) {
    errors.to = 'Enter a valid date';
  } else if (fromIso && toIso && filters.from > filters.to) {
    errors.to = 'End date must be on or after the start date';
  }

  const minCents = filters.min ? dollarsToCents(filters.min) : null;
  const maxCents = filters.max ? dollarsToCents(filters.max) : null;

  if (filters.min && minCents === null) {
    errors.min = 'Enter a valid amount';
  }
  if (filters.max && maxCents === null) {
    errors.max = 'Enter a valid amount';
  } else if (minCents !== null && maxCents !== null && minCents > maxCents) {
    errors.max = 'Maximum price must be at least the minimum';
  }

  return errors;
}

/** Convert valid EventFilters into API search parameters, or null when empty. */
export function toApiSearchParams(filters: EventFilters): EventSearchParams | null {
  const result: EventSearchParams = {};
  const trimmedQ = filters.q.trim();

  if (trimmedQ) result.q = trimmedQ;
  if (filters.category) result.category = filters.category;

  if (filters.from) {
    const fromIso = localDayStartIso(filters.from);
    if (fromIso) result.from = fromIso;
  }
  if (filters.to) {
    const toIso = localDayEndIso(filters.to);
    if (toIso) result.to = toIso;
  }
  if (filters.min) {
    const minCents = dollarsToCents(filters.min);
    if (minCents !== null) result.minPrice = minCents;
  }
  if (filters.max) {
    const maxCents = dollarsToCents(filters.max);
    if (maxCents !== null) result.maxPrice = maxCents;
  }

  return Object.keys(result).length > 0 ? result : null;
}

/** Count how many filter fields currently hold a non-empty value. */
export function countActiveFilters(filters: EventFilters): number {
  let count = 0;
  if (filters.q.trim()) count += 1;
  if (filters.category) count += 1;
  if (filters.from) count += 1;
  if (filters.to) count += 1;
  if (filters.min) count += 1;
  if (filters.max) count += 1;
  return count;
}

/** Return true when at least one filter field is active. */
export function hasActiveFilters(filters: EventFilters): boolean {
  return countActiveFilters(filters) > 0;
}
