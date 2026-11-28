import { monthsBetween } from './dates';

/**
 * The career level is worked out from the start month and today's date, in the
 * visitor's browser, so it climbs by itself: Level 7 at seven full years, Level 8
 * at eight. Nobody edits a number each month.
 */
export interface CareerProgress {
  /** Full years since the start month: the level. */
  years: number;
  /** Months into the current year of the career. */
  months: number;
  /** Months until the next level. */
  untilNext: number;
  /** 0 to 1, through the current level. */
  progress: number;
}

export function careerProgress(start: string, now: Date): CareerProgress {
  const elapsed = monthsBetween(start, null, now) - 1;
  const years = Math.floor(elapsed / 12);
  const months = elapsed % 12;
  return { years, months, untilNext: 12 - months, progress: months / 12 };
}

/** "7 yrs 4 mo", "8 yrs". */
export function formatCareer({ years, months }: CareerProgress): string {
  return months === 0 ? `${String(years)} yrs` : `${String(years)} yrs ${String(months)} mo`;
}

/** Fills the `{years}` token that content uses instead of a hard-coded number. */
export function fillYears(text: string, years: number): string {
  return text.replaceAll('{years}', String(years));
}

/** The current month as `YYYY-MM`, in UTC: a stable value for the whole month. */
export function monthKey(date: Date): string {
  return `${String(date.getUTCFullYear())}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** The first day of a `YYYY-MM` month, in UTC. */
export function monthStart(key: string): Date {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, 1));
}
