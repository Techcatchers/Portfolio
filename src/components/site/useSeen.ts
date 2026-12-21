'use client';

import { useSyncExternalStore } from 'react';
import { progressStore } from '@/lib/progress';

const subscribe = (listener: () => void) => progressStore.subscribe(listener);
const getSnapshot = () => progressStore.getSnapshot();
const getServerSnapshot = () => progressStore.getServerSnapshot();

/** The sections this visitor has seen, from their own browser. */
export function useSeen(): readonly string[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot).seen;
}
