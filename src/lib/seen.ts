/**
 * When a section counts as seen for the "2 of 6 seen" counter: most of it is on screen,
 * or, for a section taller than the screen, it fills half the screen.
 */
export interface SectionView {
  /** The share of the section that is on screen, 0 to 1. */
  ratio: number;
  /** The height of the part on screen, in pixels. */
  visibleHeight: number;
  viewportHeight: number;
}

export function countsAsSeen({ ratio, visibleHeight, viewportHeight }: SectionView): boolean {
  return ratio >= 0.6 || (viewportHeight > 0 && visibleHeight >= viewportHeight * 0.5);
}

/** Observer thresholds fine enough that tall sections report as they scroll. */
export const SEEN_THRESHOLDS: readonly number[] = Array.from({ length: 21 }, (_, i) => i / 20);
