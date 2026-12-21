/**
 * The sections a visitor has seen, for the "2 of 6 seen" counter. Kept in their own
 * browser (localStorage) and nowhere else. Every read and write is guarded, because
 * storage can be blocked or full, and the page must work without it. Shaped for React's
 * useSyncExternalStore.
 */
export interface Progress {
  seen: readonly string[];
}

/** v2: the H layout counts sections, where v1 counted Career Mode's quests. */
export const STORAGE_KEY = 'rishabh-portfolio:v2';
export const DEFAULT_PROGRESS: Progress = Object.freeze({ seen: [] });

/** Parses saved progress, falling back to defaults on anything unexpected. */
export function parseProgress(raw: string | null): Progress {
  if (raw === null) return DEFAULT_PROGRESS;
  try {
    const value: unknown = JSON.parse(raw);
    if (value === null || typeof value !== 'object') return DEFAULT_PROGRESS;
    const { seen } = value as Record<string, unknown>;
    return {
      seen: Array.isArray(seen)
        ? seen.filter((id): id is string => typeof id === 'string').slice(0, 50)
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/** Adds a section to the seen list, keeping the same object when nothing changes. */
export function markSeen(progress: Progress, id: string): Progress {
  return progress.seen.includes(id) ? progress : { seen: [...progress.seen, id] };
}

/** How many of the page's sections are in the seen list; stale ids don't count. */
export function countSeen(progress: Progress, sections: readonly string[]): number {
  return sections.filter((id) => progress.seen.includes(id)).length;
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
 * Runs in <head> before the first paint. It marks the page `js`, so controls that need
 * the script (the deck arrows, the seen counter) show only when it can drive them, and
 * it keeps an early tap on a video (before the page's code is ready) on the page: the
 * tap is remembered and that video plays once ready, instead of the link leaving for
 * YouTube.
 */
export function bootScript(): string {
  return [
    "document.documentElement.classList.add('js');",
    "document.addEventListener('click',function(e){",
    'if(window.videoReady||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;',
    "var t=e.target&&e.target.closest&&e.target.closest('a[data-video]');",
    'if(t){e.preventDefault();window.videoPending=t.dataset.video;}',
    '},true);',
  ].join('');
}
