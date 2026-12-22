import { DiamondIcon } from './icons';

/**
 * A playing card's index, printed twice: in the top-left corner, and upside down in
 * the bottom-right. Decoration, so it's hidden from screen readers: the card says the
 * same in words. With `suit`, a diamond sits under the value.
 */
export function CardIndex({ value, suit = false }: { value: string; suit?: boolean }) {
  const face = (
    <>
      {value}
      {suit && <DiamondIcon size="0.6em" weight="fill" />}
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
