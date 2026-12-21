import { asset } from './paths';

/**
 * The WebP copies of our photos, at the widths the page shows them, so a phone doesn't
 * download a desktop-sized JPEG. `npm run images` makes them; the JPEG stays as the
 * source and the fallback.
 */
export const WEBP_WIDTHS: Readonly<Record<string, readonly number[]>> = {
  // 100px wide on phones, 260px from 1024px.
  '/images/rishabh.jpg': [220, 320, 460],
  // The card's width less its padding on phones and tablets, at most 610px from 1024px.
  '/images/vaultie-trailer.jpg': [720, 1280],
  // The Earlier projects cards' posters and screenshot: 188px to 300px wide
  // (CARD_PICTURE_SIZES).
  '/images/buddies-demo.jpg': [400, 640, 960],
  '/images/geeksters-demo.jpg': [400, 640, 960],
  '/images/dr-assist.jpg': [400, 640, 960],
  '/images/doodle-live-demo.jpg': [400, 640, 960],
};

/** One WebP copy's path: `/images/rishabh.jpg` at 220 is `/images/rishabh-220.webp`. */
export function webpPath(photo: string, width: number): string {
  if (!/\.jpe?g$/.test(photo)) throw new Error(`Expected a JPEG, got "${photo}"`);
  return photo.replace(/\.jpe?g$/, `-${String(width)}.webp`);
}

/** The srcset of a photo's WebP copies, with the base path, or undefined if it has none. */
export function webpSrcSet(photo: string): string | undefined {
  const widths = WEBP_WIDTHS[photo];
  if (!widths) return undefined;
  return widths.map((width) => `${asset(webpPath(photo, width))} ${String(width)}w`).join(', ');
}
