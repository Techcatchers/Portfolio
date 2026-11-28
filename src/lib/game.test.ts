import { describe, expect, it } from 'vitest';
import { isSkinId, levelFor, nextLockedSkin, skinColor, SKINS, xpFor } from './game';

describe('xpFor', () => {
  it('rewards each quest read, with an Explorer bonus at three', () => {
    expect(xpFor(1)).toBe(70);
    expect(xpFor(2)).toBe(100);
    expect(xpFor(3)).toBe(180);
    expect(xpFor(7)).toBe(300);
  });
});

describe('levelFor', () => {
  it.each([
    [70, 1, 70],
    [100, 2, 0],
    [180, 2, 80],
    [300, 3, 50],
    [400, 4, 100],
  ])('%i XP is level %i, %i%% through', (xp, level, percent) => {
    expect(levelFor(xp)).toEqual({ level, percent });
  });
});

describe('skins', () => {
  it('unlock in order as quests are read', () => {
    expect(nextLockedSkin(1)?.id).toBe('mint');
    expect(nextLockedSkin(3)?.id).toBe('coral');
    expect(nextLockedSkin(5)?.id).toBe('ice');
    expect(nextLockedSkin(7)).toBeNull();
  });

  it('only accept known ids', () => {
    expect(isSkinId('mint')).toBe(true);
    expect(isSkinId('gold')).toBe(false);
    expect(isSkinId(undefined)).toBe(false);
  });

  it('have a colour each, amber first', () => {
    expect(skinColor('amber')).toBe(SKINS[0].color);
    expect(new Set(SKINS.map((skin) => skin.color)).size).toBe(SKINS.length);
  });
});
