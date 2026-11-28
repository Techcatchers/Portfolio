import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyToDocument,
  bootScript,
  createProgressStore,
  DEFAULT_PROGRESS,
  parseProgress,
  STORAGE_KEY,
} from './game-store';

describe('parseProgress', () => {
  it('reads saved progress', () => {
    expect(parseProgress('{"plain":true,"read":["a","b"],"skin":"mint"}')).toEqual({
      plain: true,
      read: ['a', 'b'],
      skin: 'mint',
    });
  });

  it.each([null, '', 'not json', '42', 'null', '[]'])('falls back to defaults for %j', (raw) => {
    expect(parseProgress(raw)).toEqual(DEFAULT_PROGRESS);
  });

  it('drops anything it does not expect, field by field', () => {
    expect(parseProgress('{"plain":"yes","read":["a",3,null],"skin":"gold"}')).toEqual({
      plain: false,
      read: ['a'],
      skin: null,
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
    store.update((p) => ({ ...p, plain: true }));
    expect(store.getSnapshot().plain).toBe(true);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({ plain: true });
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
    store.update((p) => ({ ...p, read: ['auxoai'] }));
    expect(store.getSnapshot().read).toEqual(['auxoai']);
  });

  it('unsubscribes', () => {
    const store = createProgressStore(() => localStorage);
    const listener = vi.fn();
    store.subscribe(listener)();
    store.update((p) => ({ ...p, plain: true }));
    expect(listener).not.toHaveBeenCalled();
    expect(store.getServerSnapshot()).toBe(DEFAULT_PROGRESS);
  });
});

describe('the document', () => {
  it('mirrors the mode and the skin onto <html>', () => {
    const root = document.createElement('html');
    applyToDocument({ plain: true, read: [], skin: 'ice' }, root);
    expect(root.dataset.mode).toBe('plain');
    expect(root.style.getPropertyValue('--skin')).toBe('#8fb4ff');
    applyToDocument(DEFAULT_PROGRESS, root);
    expect(root.dataset.mode).toBe('game');
    expect(root.style.getPropertyValue('--skin')).toBe('');
  });

  it('boot script restores the mode and skin before the first paint', () => {
    const root = document.documentElement;
    localStorage.setItem(STORAGE_KEY, '{"plain":true,"skin":"coral"}');
    new Function(bootScript())();
    expect(root.classList.contains('js')).toBe(true);
    expect(root.dataset.mode).toBe('plain');
    expect(root.style.getPropertyValue('--skin')).toBe('#ff8a5b');
  });
});
