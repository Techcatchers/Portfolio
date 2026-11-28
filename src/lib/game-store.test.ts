import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  bootScript,
  createProgressStore,
  DEFAULT_PROGRESS,
  parseProgress,
  STORAGE_KEY,
} from './game-store';

describe('parseProgress', () => {
  it('reads the quests saved as read', () => {
    expect(parseProgress('{"read":["a","b"]}')).toEqual({ read: ['a', 'b'] });
  });

  it.each([null, '', 'not json', '42', 'null', '[]', '{"read":"a"}'])(
    'falls back to defaults for %j',
    (raw) => {
      expect(parseProgress(raw)).toEqual(DEFAULT_PROGRESS);
    },
  );

  it('drops anything that is not a quest id, and old fields such as skins', () => {
    expect(parseProgress('{"plain":true,"skin":"mint","read":["a",3,null]}')).toEqual({
      read: ['a'],
    });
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
    store.update(() => ({ read: ['auxoai'] }));
    expect(store.getSnapshot().read).toEqual(['auxoai']);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual({ read: ['auxoai'] });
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
    store.update(() => ({ read: ['auxoai'] }));
    expect(store.getSnapshot().read).toEqual(['auxoai']);
  });

  it('unsubscribes', () => {
    const store = createProgressStore(() => localStorage);
    const listener = vi.fn();
    store.subscribe(listener)();
    store.update(() => ({ read: ['x'] }));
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
});
