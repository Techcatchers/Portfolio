'use client';

import { useSyncExternalStore } from 'react';
import { careerProgress, fillYears, monthKey, monthStart } from '@/lib/career';

const subscribe = () => () => undefined;

/**
 * Text with `{years}` filled in from today's month in the visitor's browser, so the
 * count climbs by itself. The static HTML carries the build month, so search engines and
 * visitors without JavaScript still read a sensible number, and hydration moves it to
 * the real month without a mismatch.
 */
export function CareerYears({
  text,
  start,
  buildMonth,
}: {
  text: string;
  /** The career start, `YYYY-MM`. */
  start: string;
  /** The month the page was built, `YYYY-MM`. */
  buildMonth: string;
}) {
  const month = useSyncExternalStore(
    subscribe,
    () => monthKey(new Date()),
    () => buildMonth,
  );
  return <>{fillYears(text, careerProgress(start, monthStart(month)).years)}</>;
}
