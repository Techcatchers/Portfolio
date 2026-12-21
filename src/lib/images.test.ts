import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BASE_PATH } from './paths';
import { WEBP_WIDTHS, webpPath, webpSrcSet } from './images';

describe('webpPath', () => {
  it('names a copy by its width', () => {
    expect(webpPath('/images/rishabh.jpg', 220)).toBe('/images/rishabh-220.webp');
    expect(webpPath('/images/x.jpeg', 640)).toBe('/images/x-640.webp');
  });

  it('only takes JPEGs', () => {
    expect(() => webpPath('/images/badge.png', 100)).toThrow(/Expected a JPEG/);
  });
});

describe('webpSrcSet', () => {
  it('lists every copy with its width and the base path', () => {
    expect(webpSrcSet('/images/rishabh.jpg')).toBe(
      [220, 320, 460]
        .map((w) => `${BASE_PATH}/images/rishabh-${String(w)}.webp ${String(w)}w`)
        .join(', '),
    );
  });

  it('gives nothing for a photo without copies', () => {
    expect(webpSrcSet('/images/other.jpg')).toBeUndefined();
  });
});

describe('the copies', () => {
  it('exist for every photo and width (run npm run images after changing a photo)', () => {
    for (const [photo, widths] of Object.entries(WEBP_WIDTHS)) {
      expect(existsSync(`public${photo}`), photo).toBe(true);
      for (const width of widths) {
        expect(existsSync(`public${webpPath(photo, width)}`), `${photo} at ${String(width)}`).toBe(
          true,
        );
      }
    }
  });
});
