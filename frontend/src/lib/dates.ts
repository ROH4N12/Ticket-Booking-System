/** Format an ISO UTC timestamp as a localized date string (e.g. "18 Dec 2026"). */
export function formatDate(iso: string, timeZone?: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone,
  }).format(date);
}

/** Format an ISO UTC timestamp as date and 12-hour time with uppercase AM/PM. */
export function formatDateTime(iso: string, timeZone?: string): string {
  const date = new Date(iso);
  const datePart = formatDate(iso, timeZone);
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  })
    .format(date)
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());

  return `${datePart}, ${timePart}`;
}

function parseYmdParts(ymd: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(year, month - 1, day);

  if (
    probe.getFullYear() !== year ||
    probe.getMonth() !== month - 1 ||
    probe.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/** Convert a YYYY-MM-DD local date into the UTC ISO instant for local 00:00:00.000. */
export function localDayStartIso(ymd: string): string | null {
  const parts = parseYmdParts(ymd);
  if (!parts) {
    return null;
  }
  return new Date(parts.year, parts.month - 1, parts.day, 0, 0, 0, 0).toISOString();
}

/** Convert a YYYY-MM-DD local date into the UTC ISO instant for local 23:59:59.999. */
export function localDayEndIso(ymd: string): string | null {
  const parts = parseYmdParts(ymd);
  if (!parts) {
    return null;
  }
  return new Date(parts.year, parts.month - 1, parts.day, 23, 59, 59, 999).toISOString();
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Convert a local YYYY-MM-DDTHH:mm string into a UTC ISO instant, or null if invalid. */
export function localDateTimeToIso(localValue: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(localValue);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);

  if (hour > 23 || minute > 59) {
    return null;
  }

  const date = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) {
    return null;
  }

  return date.toISOString();
}

/** Convert an ISO UTC instant into a local YYYY-MM-DDTHH:mm string for datetime-local inputs. */
export function isoToLocalDateTimeInput(iso: string): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = String(date.getFullYear()).padStart(4, '0');
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hour = pad2(date.getHours());
  const minute = pad2(date.getMinutes());
  return `${year}-${month}-${day}T${hour}:${minute}`;
}
