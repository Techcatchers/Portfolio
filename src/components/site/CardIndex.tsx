import { DiamondIcon } from './icons';

/**
 * A playing card's corners: a diamond in the top-left, and upside down in the
 * bottom-right, under a short index when there is one (my initials, on the hero's card).
 * Decoration, so it's hidden from screen readers. Never a result: the card already says
 * its number, and a lone "0" in a corner reads as a score.
 */
export function CardIndex({ value }: { value?: string }) {
  const face = (
    <>
      {value}
      <DiamondIcon size={value ? '0.6em' : '0.8em'} weight="fill" />
    </>
  );
  return (
    <>
      <span aria-hidden="true" className="pc-index pc-index-top">
        {face}
      </span>
      <span aria-hidden="true" className="pc-index pc-index-bottom">
        {face}
      </span>
    </>
  );
}
