import { isSkinId, skinColor, SKINS } from './game';
import type { SkinId } from './game';

/**
 * The visitor's progress: Plain view on or off, the quests they've read and their skin.
 * Kept in their own browser (localStorage) and nowhere else. Every read and write is
 * guarded, because storage can be blocked or full, and the page must work without it.
 * Shaped for React's useSyncExternalStore.
 */
export interface Progress {
  plain: boolean;
  read: readonly string[];
  skin: SkinId | null;
}

export const STORAGE_KEY = 'rishabh-portfolio:v1';
export const DEFAULT_PROGRESS: Progress = Object.freeze({ plain: false, read: [], skin: null });

/** Parses saved progress, falling back field by field on anything unexpected. */
export function parseProgress(raw: string | null): Progress {
  if (raw === null) return DEFAULT_PROGRESS;
  try {
    const value: unknown = JSON.parse(raw);
    if (value === null || typeof value !== 'object') return DEFAULT_PROGRESS;
    const record = value as Record<string, unknown>;
    return {
      plain: record.plain === true,
      read: Array.isArray(record.read)
        ? record.read.filter((id): id is string => typeof id === 'string').slice(0, 50)
        : [],
      skin: isSkinId(record.skin) ? record.skin : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/** Mirrors progress onto <html>: `data-mode` picks game or plain copy, `--skin` the accent. */
export function applyToDocument(progress: Progress, root: HTMLElement = document.documentElement) {
  root.dataset.mode = progress.plain ? 'plain' : 'game';
  if (progress.skin) {
    root.style.setProperty('--skin', skinColor(progress.skin));
  } else {
    root.style.removeProperty('--skin');
  }
}

export function createProgressStore(storage: () => Storage | undefined) {
  let current: Progress | null = null;
  const listeners = new Set<() => void>();

  function read(): Progress {
    try {
      return parseProgress(storage()?.getItem(STORAGE_KEY) ?? null);
    } catch {
      return DEFAULT_PROGRESS;
    }
  }

  return {
    getSnapshot(): Progress {
      current ??= read();
      return current;
    },
    getServerSnapshot(): Progress {
      return DEFAULT_PROGRESS;
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(change: (progress: Progress) => Progress): void {
      const before = this.getSnapshot();
      const next = change(before);
      if (next === before) return;
      current = next;
      try {
        storage()?.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage blocked or full: the progress still holds for this visit.
      }
      if (typeof document !== 'undefined') applyToDocument(next);
      listeners.forEach((listener) => {
        listener();
      });
    },
  };
}

export const progressStore = createProgressStore(() =>
  typeof window === 'undefined' ? undefined : window.localStorage,
);

/**
 * Runs in <head> before the first paint (no flash of the wrong mode or colour), and marks
 * the page `js` so the quest rail replaces the full list only when the script can drive it.
 */
export function bootScript(): string {
  return `(function(){var d=document.documentElement;d.classList.add('js');try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(
    STORAGE_KEY,
  )})||'{}');if(p.plain===true)d.dataset.mode='plain';var c=${JSON.stringify(
    Object.fromEntries(SKINS.map((skin) => [skin.id, skin.color])),
  )}[p.skin];if(c)d.style.setProperty('--skin',c)}catch(e){}})();`;
}
