import { describe, expect, it } from 'vitest';
import { levelFor, xpFor } from './game';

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
