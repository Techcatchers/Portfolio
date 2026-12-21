/**
 * Makes the WebP copies of the photos listed in src/lib/images.ts, one per width the
 * page shows them at. Run it after adding or changing a photo, and commit the copies.
 *
 *   npm run images
 */
import sharp from 'sharp';
import { WEBP_WIDTHS, webpPath } from '../src/lib/images';

for (const [photo, widths] of Object.entries(WEBP_WIDTHS)) {
  for (const width of widths) {
    const out = `public${webpPath(photo, width)}`;
    const info = await sharp(`public${photo}`)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 75, effort: 6 })
      .toFile(out);
    const size = `${String(info.width)}x${String(info.height)}`;
    console.log(`${out}: ${size}, ${String(Math.round(info.size / 1024))} KiB`);
  }
}
