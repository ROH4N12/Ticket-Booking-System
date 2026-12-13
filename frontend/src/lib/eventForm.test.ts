import { describe, expect, it, test } from 'vitest';
import type { EventDto } from '../api/types';
import {
  EMPTY_EVENT_FORM,
  eventToFormValues,
  toCreateInput,
  toUpdateInput,
  validateEventForm,
  type EventFormValues,
} from './eventForm';

function makeValidForm(overrides: Partial<EventFormValues> = {}): EventFormValues {
  return {
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T20:00',
    price: '85.00',
    seats: '18',
    ...overrides,
  };
}

function makeEvent(overrides: Partial<EventDto> = {}): EventDto {
  return {
    id: 1,
    code: 'EVT101',
    name: 'Symphony Under Glass',
    venue: 'Walt Disney Concert Hall, Los Angeles',
    category: 'concert',
    startsAt: '2026-12-18T14:30:00.000Z',
    priceCents: 8500,
    seatsAvailable: 18,
    ...overrides,
  };
}

describe('EMPTY_EVENT_FORM', () => {
  it('has empty strings for every field', () => {
    expect(EMPTY_EVENT_FORM).toEqual({
      code: '',
      name: '',
      venue: '',
      category: '',
      startsAt: '',
      price: '',
      seats: '',
    });
  });
});

describe('eventToFormValues', () => {
  it('converts an EventDto into form string values with two-decimal prices', () => {
    expect(eventToFormValues(makeEvent())).toEqual({
      code: 'EVT101',
      name: 'Symphony Under Glass',
      venue: 'Walt Disney Concert Hall, Los Angeles',
      category: 'concert',
      startsAt: '2026-12-18T20:00',
      price: '85.00',
      seats: '18',
    });

    expect(eventToFormValues(makeEvent({ priceCents: 0 })).price).toBe('0.00');
    expect(eventToFormValues(makeEvent({ priceCents: 123450 })).price).toBe(
      '1234.50'
    );
  });
});

describe('validateEventForm', () => {
  it('returns an empty object for a valid create form', () => {
    expect(validateEventForm(makeValidForm(), 'create')).toEqual({});
  });

  test.each([
    '',
    'ab',
    'A'.repeat(21),
    'evt-101',
    'EVT_1',
    'A-B',
    'ab c',
    'ab$c',
  ])('returns code error for invalid code %p', (code) => {
    expect(validateEventForm(makeValidForm({ code }), 'create').code).toBe(
      'Enter an event code of 3 to 20 letters or numbers'
    );
  });

  test.each(['abc', 'evt101', '  evt101  ', 'A'.repeat(20)])(
    'accepts valid code %p',
    (code) => {
      expect(
        validateEventForm(makeValidForm({ code }), 'create').code
      ).toBeUndefined();
    }
  );

  it('validates name required and max 120 characters', () => {
    expect(validateEventForm(makeValidForm({ name: '' }), 'create').name).toBe(
      'Enter a name'
    );
    expect(
      validateEventForm(makeValidForm({ name: '   ' }), 'create').name
    ).toBe('Enter a name');
    expect(
      validateEventForm(makeValidForm({ name: 'a'.repeat(121) }), 'create').name
    ).toBe('Name must be 120 characters or fewer');
    expect(
      validateEventForm(makeValidForm({ name: 'a'.repeat(120) }), 'create').name
    ).toBeUndefined();
  });

  it('validates venue required and max 200 characters', () => {
    expect(validateEventForm(makeValidForm({ venue: '' }), 'create').venue).toBe(
      'Enter a venue'
    );
    expect(
      validateEventForm(makeValidForm({ venue: 'v'.repeat(201) }), 'create').venue
    ).toBe('Venue must be 200 characters or fewer');
    expect(
      validateEventForm(makeValidForm({ venue: 'v'.repeat(200) }), 'create').venue
    ).toBeUndefined();
  });

  test.each(['', 'opera'])('returns category error for %p', (category) => {
    expect(
      validateEventForm(makeValidForm({ category }), 'create').category
    ).toBe('Choose a category');
  });

  test.each([
    '',
    'abc',
    '2026-12-18',
    '2026-12-18T25:00',
    '2026-02-30T10:00',
    '2026-12-18 20:00',
    '2026-12-18T20:00:30',
    '2026-12-18T20:00:00Z',
  ])('returns startsAt error for invalid date %p', (startsAt) => {
    expect(
      validateEventForm(makeValidForm({ startsAt }), 'create').startsAt
    ).toBe('Enter a valid date and time');
  });

  it('accepts a past date in startsAt', () => {
    expect(
      validateEventForm(makeValidForm({ startsAt: '2020-01-01T10:00' }), 'create')
        .startsAt
    ).toBeUndefined();
  });

  test.each(['', 'abc', '-1', '1.234', '1e3', '12,5', '$5'])(
    'returns price error for invalid price %p',
    (price) => {
      expect(
        validateEventForm(makeValidForm({ price }), 'create').price
      ).toBe('Enter a valid price of 0 or more');
    }
  );

  it('accepts "0" and "0.00" as valid prices', () => {
    expect(
      validateEventForm(makeValidForm({ price: '0' }), 'create').price
    ).toBeUndefined();
    expect(
      validateEventForm(makeValidForm({ price: '0.00' }), 'create').price
    ).toBeUndefined();
  });

  test.each(['', '-1', '1.5', 'abc', '1e2', '+2'])(
    'returns seats error in create mode for invalid seats %p',
    (seats) => {
      expect(
        validateEventForm(makeValidForm({ seats }), 'create').seats
      ).toBe('Enter a whole number of 0 or more');
    }
  );

  it('accepts "0" seats in create mode and skips seats validation in edit mode', () => {
    expect(
      validateEventForm(makeValidForm({ seats: '0' }), 'create').seats
    ).toBeUndefined();
    expect(
      validateEventForm(makeValidForm({ seats: 'invalid' }), 'edit').seats
    ).toBeUndefined();
  });

  it('reports multiple field errors together keyed by field', () => {
    const errors = validateEventForm(EMPTY_EVENT_FORM, 'create');
    expect(Object.keys(errors).sort()).toEqual([
      'category',
      'code',
      'name',
      'price',
      'seats',
      'startsAt',
      'venue',
    ]);
  });
});

describe('toCreateInput', () => {
  it('normalizes code, name, venue, category, startsAt, priceCents, and seatsAvailable', () => {
    const input = toCreateInput({
      code: '  evt101 ',
      name: '  Symphony Under Glass  ',
      venue: '  Concert Hall  ',
      category: 'CONCERT',
      startsAt: '2026-12-18T20:00',
      price: '85.5',
      seats: '18',
    });

    expect(input).toEqual({
      code: 'EVT101',
      name: 'Symphony Under Glass',
      venue: 'Concert Hall',
      category: 'concert',
      startsAt: '2026-12-18T14:30:00.000Z',
      priceCents: 8550,
      seatsAvailable: 18,
    });
  });
});

describe('toUpdateInput', () => {
  it('returns only changed normalized fields and never includes seatsAvailable', () => {
    const original = makeEvent();
    const values = eventToFormValues(original);

    const unchanged = toUpdateInput(
      {
        ...values,
        code: '  evt101  ',
        price: '85',
        seats: '999',
      },
      original
    );
    expect(unchanged.hasChanges).toBe(false);
    expect(unchanged.patch).toEqual({});

    const changed = toUpdateInput(
      {
        ...values,
        name: '  Updated Name  ',
        seats: '999',
      },
      original
    );
    expect(changed.hasChanges).toBe(true);
    expect(changed.patch).toEqual({ name: 'Updated Name' });
    expect('seatsAvailable' in changed.patch).toBe(false);
  });
});
