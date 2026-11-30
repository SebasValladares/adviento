const MS_PER_DAY = 86_400_000;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

const madridDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Madrid',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const spanishDateFormatter = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

function toValidDate(now) {
  const date = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date passed to date-utils');
  }
  return date;
}

function parseIsoDateParts(dateStr) {
  if (typeof dateStr !== 'string') {
    throw new RangeError(`Expected YYYY-MM-DD date string, got ${typeof dateStr}`);
  }
  const match = ISO_DATE_RE.exec(dateStr);
  if (!match) {
    throw new RangeError(`Invalid YYYY-MM-DD date string: ${dateStr}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(`Non-existent calendar date: ${dateStr}`);
  }
  return { year, month, day };
}

function utcDayMs(dateStr) {
  const { year, month, day } = parseIsoDateParts(dateStr);
  return Date.UTC(year, month - 1, day);
}

export function getMadridToday(now = new Date()) {
  const date = toValidDate(now);
  const parts = madridDateFormatter.formatToParts(date);
  let year = '';
  let month = '';
  let day = '';
  for (const part of parts) {
    if (part.type === 'year') year = part.value;
    else if (part.type === 'month') month = part.value;
    else if (part.type === 'day') day = part.value;
  }
  return `${year}-${month}-${day}`;
}

export function getDoorDate(startDate, dayNumber) {
  const { year, month, day } = parseIsoDateParts(startDate);
  if (!Number.isInteger(dayNumber) || dayNumber < 1) {
    throw new RangeError(`dayNumber must be a positive integer, got ${dayNumber}`);
  }
  const target = new Date(Date.UTC(year, month - 1, day + (dayNumber - 1)));
  const y = String(target.getUTCFullYear()).padStart(4, '0');
  const m = String(target.getUTCMonth() + 1).padStart(2, '0');
  const d = String(target.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatSpanishDate(dateStr) {
  const { year, month, day } = parseIsoDateParts(dateStr);
  const anchor = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return spanishDateFormatter.format(anchor);
}

export function getDoorUnlockInfo(dateStr, isPreview = false, now = new Date()) {
  parseIsoDateParts(dateStr);
  const todayStr = getMadridToday(now);
  const diffDays = Math.round((utcDayMs(dateStr) - utcDayMs(todayStr)) / MS_PER_DAY);
  return {
    unlocked: Boolean(isPreview) || todayStr >= dateStr,
    isToday: todayStr === dateStr,
    daysRemaining: Math.max(0, diffDays),
    formattedDate: formatSpanishDate(dateStr),
  };
}
