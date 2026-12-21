import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  bootScript,
  countSeen,
  createProgressStore,
  DEFAULT_PROGRESS,
  markSeen,
  parseProgress,
  STORAGE_KEY,
} from './progress';

describe('parseProgress', () => {
  it('reads the sections saved as seen', () => {
    expect(parseProgress('{"seen":["a","b"]}')).toEqual({ seen: ['a', 'b'] });
  });

  it.each([null, '', 'not json', '42', 'null', '[]', '{"seen":"a"}'])(
    'falls back to defaults for %j',
    (raw) => {
      expect(parseProgress(raw)).toEqual(DEFAULT_PROGRESS);
    },
  );

  it('drops anything that is not a section id, and old fields such as read quests', () => {
    expect(parseProgress('{"read":["auxoai"],"seen":["a",3,null]}')).toEqual({
      seen: ['a'],
    });
  });
});

describe('markSeen and countSeen', () => {
  const sections = ['research', 'work', 'contact'];

  it('adds a section once, and keeps the same object when it is already there', () => {
    const once = markSeen(DEFAULT_PROGRESS, 'work');
    expect(once.seen).toEqual(['work']);
    expect(markSeen(once, 'work')).toBe(once);
  });

  it("counts only the page's own sections", () => {
    expect(countSeen({ seen: ['work', 'auxoai', 'contact'] }, sections)).toBe(2);
    expect(countSeen(DEFAULT_PROGRESS, sections)).toBe(0);
  });
});

describe('createProgressStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves updates and tells listeners', () => {
    const store = createProgressStore(() => localStorage);
    const listener = vi.fn();
    store.subscribe(listener);
    store.update(() => ({ seen: ['work'] }));
    expect(store.getSnapshot().seen).toEqual(['work']);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual({ seen: ['work'] });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('skips work when nothing changed', () => {
    const store = createProgressStore(() => localStorage);
    const listener = vi.fn();
    store.subscribe(listener);
    store.update((p) => p);
    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps working for this visit when storage is blocked', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    const store = createProgressStore(() => blocked);
    expect(store.getSnapshot()).toEqual(DEFAULT_PROGRESS);
    store.update(() => ({ seen: ['work'] }));
    expect(store.getSnapshot().seen).toEqual(['work']);
  });

  it('unsubscribes', () => {
    const store = createProgressStore(() => localStorage);
    const listener = vi.fn();
    store.subscribe(listener)();
    store.update(() => ({ seen: ['x'] }));
    expect(listener).not.toHaveBeenCalled();
    expect(store.getServerSnapshot()).toBe(DEFAULT_PROGRESS);
  });
});

describe('bootScript', () => {
  it('marks the page as running JavaScript before the first paint', () => {
    document.documentElement.classList.remove('js');
    new Function(bootScript())();
    expect(document.documentElement.classList.contains('js')).toBe(true);
  });

  it('keeps an early tap on a video on the page, and lets go once the page is ready', () => {
    new Function(bootScript())();
    const trailer = document.createElement('a');
    trailer.href = 'https://youtu.be/QDVE9UOqQV4';
    trailer.dataset.video = 'QDVE9UOqQV4';
    document.body.append(trailer);
    window.videoReady = false;
    window.videoPending = undefined;

    const early = new MouseEvent('click', { bubbles: true, cancelable: true });
    trailer.dispatchEvent(early);
    expect(early.defaultPrevented).toBe(true);
    expect(window.videoPending).toBe('QDVE9UOqQV4');

    window.videoReady = true;
    const later = new MouseEvent('click', { bubbles: true, cancelable: true });
    // Stand in for React's handler so jsdom does not try to navigate.
    trailer.addEventListener('click', (event) => {
      expect(event.defaultPrevented).toBe(false);
      event.preventDefault();
    });
    trailer.dispatchEvent(later);

    const modified = new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true });
    window.videoReady = false;
    trailer.dispatchEvent(modified);
    trailer.remove();
    delete window.videoReady;
    delete window.videoPending;
  });
});
