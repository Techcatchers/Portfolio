import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { MIN_PSNR, psnr, smallerPng, smallerPngResponse } from './png';

type Png = Uint8Array<ArrayBuffer>;
const WIDTH = 240;
const HEIGHT = 120;

/** A picture drawn pixel by pixel, saved as a lightly compressed PNG, like next/og's. */
async function drawn(paint: (x: number, y: number) => [number, number, number, number]) {
  const pixels = Buffer.alloc(WIDTH * HEIGHT * 4);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) pixels.set(paint(x, y), (y * WIDTH + x) * 4);
  }
  const png = await sharp(pixels, { raw: { width: WIDTH, height: HEIGHT, channels: 4 } })
    .png({ compressionLevel: 0 })
    .toBuffer();
  return new Uint8Array(png) as Png;
}

/** A felt gradient with a lime card on it: a few hundred colours, all opaque. */
const card = () =>
  drawn((x, y) => {
    const onCard = x > 60 && x < 120 && y > 30 && y < 90;
    return onCard ? [196, 240, 65, 255] : [7, Math.round(36 + (y / HEIGHT) * 72), 25, 255];
  });

/** Noise in every channel: far more colours than a palette holds. */
const noise = () => {
  let seed = 7;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) % 256;
  return drawn(() => [next(), next(), next(), 255]);
};

const pixelsOf = (png: Uint8Array) => sharp(png).ensureAlpha().raw().toBuffer();

describe('smallerPng', () => {
  it('makes a drawn picture far smaller, and it still looks the same', async () => {
    const png = await card();
    const smaller = await smallerPng(png);
    expect(smaller.length).toBeLessThan(png.length / 10);
    expect(await psnr(png, smaller)).toBeGreaterThanOrEqual(MIN_PSNR);
    const { format, width, height } = await sharp(smaller).metadata();
    expect([format, width, height]).toEqual(['png', WIDTH, HEIGHT]);
  });

  it('keeps every pixel when a palette would show, as on noise', async () => {
    const png = await noise();
    const smaller = await smallerPng(png);
    expect(smaller.length).toBeLessThanOrEqual(png.length);
    expect(Buffer.compare(await pixelsOf(smaller), await pixelsOf(png))).toBe(0);
  });

  it('keeps what is see-through', async () => {
    const png = await drawn((x, y) => [196, 240, 65, x < 20 || y < 10 ? 0 : 255]);
    const smaller = await smallerPng(png);
    expect((await sharp(smaller).metadata()).hasAlpha).toBe(true);
    expect(await psnr(png, smaller)).toBeGreaterThanOrEqual(MIN_PSNR);
  });

  it('never returns a bigger file', async () => {
    const best = await smallerPng(await card());
    expect((await smallerPng(best)).length).toBeLessThanOrEqual(best.length);
  });
});

describe('psnr', () => {
  it('is infinite for the same picture and finite for a changed one', async () => {
    const png = await card();
    expect(await psnr(png, png)).toBe(Infinity);
    const changed = await drawn((x, y) =>
      x === 0 && y === 0 ? [255, 0, 0, 255] : [7, 36, 25, 255],
    );
    const plain = await drawn(() => [7, 36, 25, 255]);
    const value = await psnr(plain, changed);
    expect(value).toBeGreaterThan(30);
    expect(value).toBeLessThan(Infinity);
  });

  it('refuses pictures of different sizes', async () => {
    const small = new Uint8Array(
      await sharp({ create: { width: 2, height: 2, channels: 4, background: '#000' } })
        .png()
        .toBuffer(),
    );
    await expect(psnr(await card(), small)).rejects.toThrow(/same size/);
  });
});

describe('smallerPngResponse', () => {
  it('keeps the status and the PNG type, and drops the stale length', async () => {
    const png = await card();
    const response = new Response(png, {
      status: 200,
      headers: {
        'content-type': 'image/png',
        'content-length': String(png.length),
        'cache-control': 'public, immutable, no-transform, max-age=31536000',
      },
    });
    const smaller = await smallerPngResponse(response);
    expect(smaller.status).toBe(200);
    expect(smaller.headers.get('content-type')).toBe('image/png');
    expect(smaller.headers.get('content-length')).toBeNull();
    expect(smaller.headers.get('cache-control')).toContain('immutable');
    const body = new Uint8Array(await smaller.arrayBuffer());
    expect(body.length).toBeLessThan(png.length);
    expect(await psnr(png, body)).toBeGreaterThanOrEqual(MIN_PSNR);
  });
});
