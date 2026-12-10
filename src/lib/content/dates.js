const calendarPattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

function parseDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const text = value.trim();
  const parts = calendarPattern.exec(text);
  const date = new Date(text);
  if (!Number.isFinite(date.getTime())) return null;
  // Reject impossible calendar dates instead of silently moving into another month.
  if (parts && (
    date.getUTCFullYear() !== Number(parts[1]) ||
    date.getUTCMonth() + 1 !== Number(parts[2]) ||
    date.getUTCDate() !== Number(parts[3])
  )) return null;
  return date;
}

/** News dates describe a calendar day, independent of the reader's time zone. */
export function formatNewsDate(value) {
  const date = parseDate(value);
  return date ? dateFormatter.format(date) : typeof value === 'string' ? value : '';
}

export function newsDateOrder(value) {
  return parseDate(value)?.getTime() ?? -Infinity;
}
