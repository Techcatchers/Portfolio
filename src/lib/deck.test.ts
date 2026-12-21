import { describe, expect, it } from 'vitest';
import { deckEnds, deckStep } from './deck';

describe('deckEnds', () => {
  it('is at the start before any scrolling', () => {
    expect(deckEnds({ scrollLeft: 0, scrollWidth: 1200, clientWidth: 400 })).toEqual({
      atStart: true,
      atEnd: false,
    });
  });

  it('is in the middle part of the way along', () => {
    expect(deckEnds({ scrollLeft: 300, scrollWidth: 1200, clientWidth: 400 })).toEqual({
      atStart: false,
      atEnd: false,
    });
  });

  it('reaches the end within a pixel or two, as browsers round', () => {
    expect(deckEnds({ scrollLeft: 799.4, scrollWidth: 1200, clientWidth: 400 }).atEnd).toBe(true);
  });

  it('is at both ends when everything fits', () => {
    expect(deckEnds({ scrollLeft: 0, scrollWidth: 400, clientWidth: 400 })).toEqual({
      atStart: true,
      atEnd: true,
    });
  });
});

describe('deckStep', () => {
  it('moves one card and its gap', () => {
    expect(deckStep(1000, 340, 16)).toBe(356);
  });

  it('falls back to most of the visible width', () => {
    expect(deckStep(1000)).toBe(800);
    expect(deckStep(1000, 0)).toBe(800);
    expect(deckStep(200)).toBe(240);
  });
});
