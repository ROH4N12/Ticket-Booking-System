const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format integer minor units (paise) as an INR currency string. */
export function formatPriceCents(cents: number): string {
  return inrFormatter.format(cents / 100);
}

/** Parse a non-negative rupee string with up to two decimals into integer minor units (paise). */
export function dollarsToCents(raw: string): number | null {
  const trimmed = raw.trim();
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(trimmed);
  if (!match) {
    return null;
  }

  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? '').padEnd(2, '0'));
  const cents = whole * 100 + fraction;

  return Number.isSafeInteger(cents) ? cents : null;
}

/** Multiply unit price in cents by ticket quantity. */
export function totalCents(priceCents: number, tickets: number): number {
  return priceCents * tickets;
}
