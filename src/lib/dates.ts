/** Dates in content are year-months, written `YYYY-MM`. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface YearMonth {
  year: number;
  month: number; // 1-12
}

export function parseYearMonth(value: string): YearMonth {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match) {
    throw new Error(`Expected a YYYY-MM date, got "${value}"`);
  }
  return { year: Number(match[1]), month: Number(match[2]) };
}

export function toYearMonth(date: Date): YearMonth {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

export function formatYearMonth(value: string): string {
  const { year, month } = parseYearMonth(value);
  return `${MONTHS[month - 1] ?? ''} ${String(year)}`;
}

/** The month of a full `YYYY-MM-DD` date, such as "Dec 2023" for an article's date. */
export function formatMonthOf(date: string): string {
  const match = /^(\d{4}-(?:0[1-9]|1[0-2]))-(0[1-9]|[12]\d|3[01])$/.exec(date);
  if (!match?.[1]) {
    throw new Error(`Expected a YYYY-MM-DD date, got "${date}"`);
  }
  return formatYearMonth(match[1]);
}

/** "Apr 2021 - Nov 2023", or "Nov 2025 - now" for a role that hasn't ended. */
export function formatRange(start: string, end: string | null): string {
  return `${formatYearMonth(start)} - ${end === null ? 'now' : formatYearMonth(end)}`;
}

/** Whole months covered by a range, counting both the first and the last month. */
export function monthsBetween(start: string, end: string | null, now: Date = new Date()): number {
  const from = parseYearMonth(start);
  const to = end === null ? toYearMonth(now) : parseYearMonth(end);
  const months = (to.year - from.year) * 12 + (to.month - from.month) + 1;
  if (months < 1) {
    throw new Error(`Range ends before it starts: ${start} to ${end ?? 'now'}`);
  }
  return months;
}

/** "2y 8m", "1y", "6m". */
export function formatDuration(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${String(rest)}m`;
  if (rest === 0) return `${String(years)}y`;
  return `${String(years)}y ${String(rest)}m`;
}

/** Full years of experience since a start month, e.g. 7 for July 2019 to November 2026. */
export function yearsSince(start: string, now: Date = new Date()): number {
  return Math.floor((monthsBetween(start, null, now) - 1) / 12);
}

/** A compact year range for tabs: "2025-now", "2025", "2021-23". */
export function shortRange(start: string, end: string | null): string {
  const from = parseYearMonth(start).year;
  if (end === null) return `${String(from)}-now`;
  const to = parseYearMonth(end).year;
  if (to === from) return String(from);
  return `${String(from)}-${String(to).slice(2)}`;
}
