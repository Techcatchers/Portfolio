'use client';

import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react/dist/ssr';
import { useCallback, useSyncExternalStore } from 'react';
import { deckEnds, deckStep } from '@/lib/deck';

/** Before the page measures the deck (and on the server): at the start, more to the right. */
const START = 'start';

/**
 * Previous and Next for a deck: each press moves it one card. A button turns inactive at
 * its end. Motion is smooth unless the visitor asks for reduced motion. Touch screens
 * don't show them: there the deck is swiped, and the peeking card says so.
 */
export function DeckButtons({
  deckId,
  prevLabel,
  nextLabel,
}: {
  deckId: string;
  prevLabel: string;
  nextLabel: string;
}) {
  const subscribe = useCallback(
    (changed: () => void) => {
      const deck = document.getElementById(deckId);
      deck?.addEventListener('scroll', changed, { passive: true });
      window.addEventListener('resize', changed);
      return () => {
        deck?.removeEventListener('scroll', changed);
        window.removeEventListener('resize', changed);
      };
    },
    [deckId],
  );
  // A string, so React can compare snapshots: "start", "middle", "end" or "both".
  const position = useSyncExternalStore(
    subscribe,
    () => {
      const deck = document.getElementById(deckId);
      if (!deck) return START;
      const { atStart, atEnd } = deckEnds(deck);
      if (atStart && atEnd) return 'both';
      if (atStart) return START;
      return atEnd ? 'end' : 'middle';
    },
    () => START,
  );
  const atStart = position === START || position === 'both';
  const atEnd = position === 'end' || position === 'both';

  const move = (direction: 1 | -1) => {
    const deck = document.getElementById(deckId);
    if (!deck) return;
    const card = deck.querySelector('li');
    const gap = Number.parseFloat(getComputedStyle(deck).columnGap) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    deck.scrollBy({
      left: direction * deckStep(deck.clientWidth, card?.getBoundingClientRect().width, gap),
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="js-only flex gap-2.5 touch:hidden">
      <button
        type="button"
        className="icon-btn size-12"
        aria-controls={deckId}
        aria-label={prevLabel}
        // aria-disabled, not disabled: a disabled button would drop keyboard focus.
        aria-disabled={atStart}
        onClick={() => {
          if (!atStart) move(-1);
        }}
      >
        <ArrowLeftIcon size={20} weight="bold" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-btn icon-btn-lime size-12"
        aria-controls={deckId}
        aria-label={nextLabel}
        aria-disabled={atEnd}
        onClick={() => {
          if (!atEnd) move(1);
        }}
      >
        <ArrowRightIcon size={20} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
}
