import type { ReactNode } from 'react';

interface GameLabelProps {
  game: ReactNode;
  plain: ReactNode;
}

/**
 * Both wordings are in the HTML; `data-mode` on <html> shows one. Switching to Plain
 * view needs no re-render, and crawlers see the game wording (the default).
 */
export function GameLabel({ game, plain }: GameLabelProps) {
  return (
    <>
      <span className="game-only">{game}</span>
      <span className="plain-only">{plain}</span>
    </>
  );
}
