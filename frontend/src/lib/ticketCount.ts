export type ParseTicketResult =
  | { ok: true; value: number }
  | { ok: false; message: string };

/** Format remaining seat count with correct singular/plural noun. */
export function seatsLeftLabel(count: number): string {
  return count === 1 ? '1 seat left' : `${count} seats left`;
}

/** Validate a raw ticket quantity string against available seats. */
export function parseTicketInput(
  raw: string,
  seatsAvailable: number
): ParseTicketResult {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed) || /^0+$/.test(trimmed)) {
    return { ok: false, message: 'Enter a whole number of at least 1' };
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed > seatsAvailable) {
    return { ok: false, message: `Only ${seatsLeftLabel(seatsAvailable)}` };
  }

  return { ok: true, value: parsed };
}

/** Step a raw ticket input by delta, clamping within [1, seatsAvailable]. */
export function stepTickets(
  raw: string,
  delta: number,
  seatsAvailable: number
): number {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed) || /^0+$/.test(trimmed)) {
    return 1;
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed > seatsAvailable) {
    return Math.max(1, seatsAvailable);
  }

  return Math.min(Math.max(1, seatsAvailable), Math.max(1, parsed + delta));
}
