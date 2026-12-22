import sharp from 'sharp';

/**
 * How close a smaller version must stay to the picture as drawn, as a peak
 * signal-to-noise ratio. Past about 40 dB eyes can't tell two pictures apart; 45 leaves
 * a margin. The link preview's palette version measured 49 dB (2026-12-22).
 */
export const MIN_PSNR = 45;

type Png = Uint8Array<ArrayBuffer>;

/**
 * The same picture in fewer bytes. The PNGs next/og draws (the link preview and the
 * icons) come out lightly compressed: the link preview was 222 KB. Two encodings compete
 * with the original, and the smallest wins:
 *
 * - lossless, at full compression, without the alpha channel when nothing is see-through;
 * - a 256-colour palette (the link preview: 66 KB), kept only when it measures at least
 *   MIN_PSNR against the original, so it can't band a gradient or speckle a photo.
 */
export async function smallerPng(png: Png): Promise<Png> {
  const { isOpaque } = await sharp(png).stats();
  const source = () => (isOpaque ? sharp(png).removeAlpha() : sharp(png));
  const [lossless, palette] = await Promise.all([
    source().png({ compressionLevel: 9, adaptiveFiltering: true, palette: false }).toBuffer(),
    source()
      .png({ palette: true, colours: 256, quality: 100, effort: 10, compressionLevel: 9 })
      .toBuffer(),
  ]);
  const candidates: Png[] = [png, new Uint8Array(lossless)];
  if ((await psnr(png, palette)) >= MIN_PSNR) candidates.push(new Uint8Array(palette));
  return candidates.reduce((best, next) => (next.length < best.length ? next : best));
}

/** Peak signal-to-noise ratio of two pictures of one size, in dB (Infinity if identical). */
export async function psnr(a: Uint8Array, b: Uint8Array): Promise<number> {
  const raw = (png: Uint8Array) =>
    sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [x, y] = [await raw(a), await raw(b)];
  if (x.info.width !== y.info.width || x.info.height !== y.info.height) {
    throw new Error('psnr compares two pictures of the same size');
  }
  let sum = 0;
  for (let i = 0; i < x.data.length; i++) {
    const d = (x.data[i] ?? 0) - (y.data[i] ?? 0);
    sum += d * d;
  }
  const mse = sum / x.data.length;
  return mse === 0 ? Infinity : 10 * Math.log10((255 * 255) / mse);
}

/** A route's PNG response, made smaller by smallerPng, with the same status and type. */
export async function smallerPngResponse(response: Response): Promise<Response> {
  const png = await smallerPng(new Uint8Array(await response.arrayBuffer()));
  const headers = new Headers(response.headers);
  headers.set('content-type', 'image/png');
  headers.delete('content-length');
  return new Response(png, { status: response.status, headers });
}
