'use client';

import { useSyncExternalStore } from 'react';
import { monthKey } from '@/lib/career';

const subscribe = () => () => undefined;

/**
 * Today's month in the visitor's browser. The static HTML carries the build month
 * (`buildMonth`), so search engines and no-JavaScript visitors still get a sensible
 * value, and hydration then moves it to the real month without a mismatch.
 */
export function useMonth(buildMonth: string): string {
  return useSyncExternalStore(
    subscribe,
    () => monthKey(new Date()),
    () => buildMonth,
  );
}
