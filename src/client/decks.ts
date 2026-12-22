import { deckEnds, deckStep } from '@/lib/deck';

/**
 * The arrows beside a deck: each press moves it one card, and an arrow turns inactive at
 * its end. Motion is smooth unless the visitor asks for reduced motion.
 */
export function startDecks(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-deck-move]')) {
    const deck = document.getElementById(button.getAttribute('aria-controls') ?? '');
    if (!deck) continue;
    const direction = Number(button.dataset.deckMove);
    // aria-disabled, not disabled: a disabled button would drop keyboard focus.
    const update = () => {
      const { atStart, atEnd } = deckEnds(deck);
      button.setAttribute('aria-disabled', String(direction < 0 ? atStart : atEnd));
    };
    update();
    deck.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const card = deck.querySelector('li')?.getBoundingClientRect().width;
      const gap = Number.parseFloat(getComputedStyle(deck).columnGap) || 0;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      deck.scrollBy({
        left: direction * deckStep(deck.clientWidth, card, gap),
        behavior: reduce ? 'auto' : 'smooth',
      });
    });
  }
}
