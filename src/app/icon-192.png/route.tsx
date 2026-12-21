import { cardMarkIcon } from '../card-mark';

/** The card mark at /icon-192.png, written to out/ at build time (see src/lib/icons.ts). */
export const dynamic = 'force-static';

export function GET() {
  return cardMarkIcon('/icon-192.png');
}
