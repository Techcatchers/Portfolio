import { describe, expect, it } from 'vitest';
import { countsAsSeen, SEEN_THRESHOLDS } from './seen';

describe('countsAsSeen', () => {
  it('counts a short section once most of it shows', () => {
    expect(countsAsSeen({ ratio: 0.6, visibleHeight: 300, viewportHeight: 900 })).toBe(true);
    expect(countsAsSeen({ ratio: 0.4, visibleHeight: 200, viewportHeight: 900 })).toBe(false);
  });

  it('counts a tall section once it fills half the screen', () => {
    expect(countsAsSeen({ ratio: 0.2, visibleHeight: 450, viewportHeight: 900 })).toBe(true);
    expect(countsAsSeen({ ratio: 0.1, visibleHeight: 300, viewportHeight: 900 })).toBe(false);
  });

  it('never counts with no viewport to measure', () => {
    expect(countsAsSeen({ ratio: 0.1, visibleHeight: 0, viewportHeight: 0 })).toBe(false);
  });
});

describe('SEEN_THRESHOLDS', () => {
  it('runs from 0 to 1 in twentieths', () => {
    expect(SEEN_THRESHOLDS[0]).toBe(0);
    expect(SEEN_THRESHOLDS.at(-1)).toBe(1);
    expect(SEEN_THRESHOLDS).toHaveLength(21);
  });
});
