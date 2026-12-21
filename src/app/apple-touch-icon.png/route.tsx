import { cardMarkIcon } from '../card-mark';

/** The card mark at /apple-touch-icon.png, written to out/ at build time (see src/lib/icons.ts). */
export const dynamic = 'force-static';

export function GET() {
  return cardMarkIcon('/apple-touch-icon.png');
}
