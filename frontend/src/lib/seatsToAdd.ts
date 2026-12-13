export const MAX_SEATS = 2147483647;

export type SeatsToAddResult =
  | { ok: true; value: number }
  | { ok: false; message: string };

/** Validate a seat increment string against positive-integer and 32-bit max constraints. */
export function parseSeatsToAdd(
  raw: string,
  currentSeats: number
): SeatsToAddResult {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, message: 'Enter a whole number of at least 1' };
  }

  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 1) {
    return { ok: false, message: 'Enter a whole number of at least 1' };
  }

  if (currentSeats + value > MAX_SEATS) {
    return {
      ok: false,
      message: 'That would exceed the maximum of 2,147,483,647 seats',
    };
  }

  return { ok: true, value };
}

/** Format the current seat count helper text shown in AddSeatsDialog. */
export function currentSeatsLabel(count: number): string {
  return `Currently ${count} ${count === 1 ? 'seat' : 'seats'} available.`;
}
