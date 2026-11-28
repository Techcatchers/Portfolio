'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import type { SkinId } from '@/lib/game';
import { progressStore } from '@/lib/game-store';

const subscribe = (listener: () => void) => progressStore.subscribe(listener);
const getSnapshot = () => progressStore.getSnapshot();
const getServerSnapshot = () => progressStore.getServerSnapshot();

/**
 * The visitor's saved progress. `firstQuestId` counts as read from the start: it is the
 * quest the log opens on.
 */
export function useProgress(firstQuestId?: string) {
  const progress = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const readIds = useMemo(
    () => new Set(firstQuestId ? [firstQuestId, ...progress.read] : progress.read),
    [firstQuestId, progress.read],
  );

  const markRead = useCallback((id: string) => {
    progressStore.update((current) =>
      current.read.includes(id) ? current : { ...current, read: [...current.read, id] },
    );
  }, []);

  const togglePlain = useCallback(() => {
    progressStore.update((current) => ({ ...current, plain: !current.plain }));
  }, []);

  const setSkin = useCallback((skin: SkinId) => {
    progressStore.update((current) => ({ ...current, skin }));
  }, []);

  return {
    plain: progress.plain,
    skin: progress.skin,
    readIds,
    questsRead: readIds.size,
    markRead,
    togglePlain,
    setSkin,
  };
}
