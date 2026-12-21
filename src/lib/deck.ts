/**
 * Decks are rows of cards that scroll sideways. These helpers decide where the arrow
 * buttons move a deck, and when one of them has nowhere left to go.
 */
export interface DeckMetrics {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
}

/** Browsers report fractional scroll positions; within this many pixels counts as the end. */
const SLACK = 2;

export function deckEnds({ scrollLeft, scrollWidth, clientWidth }: DeckMetrics) {
  return {
    atStart: scrollLeft <= SLACK,
    atEnd: scrollLeft + clientWidth >= scrollWidth - SLACK,
  };
}

/**
 * How far one press moves the deck: one card and its gap, so the next card snaps
 * into place. Without a card to measure, most of the visible width.
 */
export function deckStep(clientWidth: number, cardWidth?: number, gap = 0): number {
  if (cardWidth && cardWidth > 0) return cardWidth + gap;
  return Math.max(240, Math.round(clientWidth * 0.8));
}
