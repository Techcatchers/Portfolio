/**
 * The visitor's progress: the quests they've read. Kept in their own browser
 * (localStorage) and nowhere else. Every read and write is guarded, because storage can
 * be blocked or full, and the page must work without it. Shaped for React's
 * useSyncExternalStore.
 */
export interface Progress {
  read: readonly string[];
}

export const STORAGE_KEY = 'rishabh-portfolio:v1';
export const DEFAULT_PROGRESS: Progress = Object.freeze({ read: [] });

/** Parses saved progress, falling back to defaults on anything unexpected. */
export function parseProgress(raw: string | null): Progress {
  if (raw === null) return DEFAULT_PROGRESS;
  try {
    const value: unknown = JSON.parse(raw);
    if (value === null || typeof value !== 'object') return DEFAULT_PROGRESS;
    const { read } = value as Record<string, unknown>;
    return {
      read: Array.isArray(read)
        ? read.filter((id): id is string => typeof id === 'string').slice(0, 50)
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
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
 * Runs in <head> before the first paint. It marks the page `js`, so the quest rail
 * replaces the full list only when the script can drive it, and it keeps an early tap on
 * the trailer (before the page's code is ready) on the page: the tap is remembered and
 * the trailer plays once ready, instead of the link leaving for YouTube.
 */
export function bootScript(): string {
  return [
    "document.documentElement.classList.add('js');",
    "document.addEventListener('click',function(e){",
    'if(window.trailerReady||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;',
    "var t=e.target&&e.target.closest&&e.target.closest('a[data-trailer]');",
    'if(t){e.preventDefault();window.trailerPending=true;}',
    '},true);',
  ].join('');
}
