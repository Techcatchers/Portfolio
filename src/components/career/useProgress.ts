'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { progressStore } from '@/lib/game-store';

const subscribe = (listener: () => void) => progressStore.subscribe(listener);
const getSnapshot = () => progressStore.getSnapshot();
const getServerSnapshot = () => progressStore.getServerSnapshot();

/**
 * The quests the visitor has read. `firstQuestId` counts as read from the start: it is
 * the quest the log opens on.
 */
export function useProgress(firstQuestId?: string) {
  const progress = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const readIds = useMemo(
    () => new Set(firstQuestId ? [firstQuestId, ...progress.read] : progress.read),
    [firstQuestId, progress.read],
  );

  const markRead = useCallback((id: string) => {
    progressStore.update((current) =>
      current.read.includes(id) ? current : { read: [...current.read, id] },
    );
  }, []);

  return { readIds, questsRead: readIds.size, markRead };
}
