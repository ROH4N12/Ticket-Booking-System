import type {
  Category,
  CreateEventInput,
  EventDto,
  UpdateEventInput,
} from '../api/types';
import { CATEGORIES } from './categories';
import { isoToLocalDateTimeInput, localDateTimeToIso } from './dates';
import { dollarsToCents } from './money';

export type EventFormMode = 'create' | 'edit';

export interface EventFormValues {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: string;
  seats: string;
}

export type EventFormField = keyof EventFormValues;
export type EventFormErrors = Partial<Record<EventFormField, string>>;

export const EMPTY_EVENT_FORM: EventFormValues = {
  code: '',
  name: '',
  venue: '',
  category: '',
  startsAt: '',
  price: '',
  seats: '',
};

const CODE_REGEX = /^[A-Z0-9_-]{3,20}$/;

/** Convert an existing EventDto into form string values for editing. */
export function eventToFormValues(event: EventDto): EventFormValues {
  return {
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: isoToLocalDateTimeInput(event.startsAt),
    price: (event.priceCents / 100).toFixed(2),
    seats: String(event.seatsAvailable),
  };
}

/** Validate admin event form values in create or edit mode. */
export function validateEventForm(
  values: EventFormValues,
  mode: EventFormMode
): EventFormErrors {
  const errors: EventFormErrors = {};

  const normalizedCode = values.code.trim().toUpperCase();
  if (!CODE_REGEX.test(normalizedCode)) {
    errors.code =
      'Enter an event code of 3 to 20 letters, numbers, hyphens or underscores';
  }

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Enter a name';
  } else if (name.length > 120) {
    errors.name = 'Name must be 120 characters or fewer';
  }

  const venue = values.venue.trim();
  if (!venue) {
    errors.venue = 'Enter a venue';
  } else if (venue.length > 200) {
    errors.venue = 'Venue must be 200 characters or fewer';
  }

  const category = values.category.trim().toLowerCase() as Category;
  if (!CATEGORIES.includes(category)) {
    errors.category = 'Choose a category';
  }

  if (!localDateTimeToIso(values.startsAt)) {
    errors.startsAt = 'Enter a valid date and time';
  }

  if (dollarsToCents(values.price) === null) {
    errors.price = 'Enter a valid price of 0 or more';
  }

  if (mode === 'create') {
    const trimmedSeats = values.seats.trim();
    const parsedSeats = Number(trimmedSeats);
    if (
      !/^\d+$/.test(trimmedSeats) ||
      !Number.isSafeInteger(parsedSeats) ||
      parsedSeats < 0
    ) {
      errors.seats = 'Enter a whole number of 0 or more';
    }
  }

  return errors;
}

/** Normalize validated form values into a CreateEventInput payload. */
export function toCreateInput(values: EventFormValues): CreateEventInput {
  const startsAt = localDateTimeToIso(values.startsAt);
  const priceCents = dollarsToCents(values.price);
  if (!startsAt || priceCents === null) {
    throw new Error('Cannot build create input from invalid form values');
  }

  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category.trim().toLowerCase() as Category,
    startsAt,
    priceCents,
    seatsAvailable: Number(values.seats.trim()),
  };
}

/** Compute a minimal UpdateEventInput patch containing only changed normalized fields. */
export function toUpdateInput(
  values: EventFormValues,
  original: EventDto
): { patch: UpdateEventInput; hasChanges: boolean } {
  const startsAt = localDateTimeToIso(values.startsAt);
  const priceCents = dollarsToCents(values.price);
  if (!startsAt || priceCents === null) {
    throw new Error('Cannot build update input from invalid form values');
  }

  const patch: UpdateEventInput = {};
  const code = values.code.trim().toUpperCase();
  const name = values.name.trim();
  const venue = values.venue.trim();
  const category = values.category.trim().toLowerCase() as Category;

  if (code !== original.code.trim().toUpperCase()) {
    patch.code = code;
  }
  if (name !== original.name) {
    patch.name = name;
  }
  if (venue !== original.venue) {
    patch.venue = venue;
  }
  if (category !== original.category) {
    patch.category = category;
  }
  if (startsAt !== new Date(original.startsAt).toISOString()) {
    patch.startsAt = startsAt;
  }
  if (priceCents !== original.priceCents) {
    patch.priceCents = priceCents;
  }

  return {
    patch,
    hasChanges: Object.keys(patch).length > 0,
  };
}
