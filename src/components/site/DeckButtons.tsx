import { ArrowLeftIcon, ArrowRightIcon } from './icons';

/**
 * Previous and Next for a deck; `src/client/decks.ts` moves it, and turns a button
 * inactive at its end. Touch screens don't show them: there the deck is swiped, and the
 * peeking card says so.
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
  return (
    <div className="js-only flex gap-2.5 touch:hidden">
      <button
        type="button"
        className="icon-btn size-12"
        aria-controls={deckId}
        aria-label={prevLabel}
        aria-disabled="true"
        data-deck-move="-1"
        suppressHydrationWarning
      >
        <ArrowLeftIcon size={20} weight="bold" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-btn icon-btn-lime size-12"
        aria-controls={deckId}
        aria-label={nextLabel}
        aria-disabled="false"
        data-deck-move="1"
        suppressHydrationWarning
      >
        <ArrowRightIcon size={20} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
}
