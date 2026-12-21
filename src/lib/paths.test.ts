import { describe, expect, it } from 'vitest';
import { asset, BASE_PATH } from './paths';

describe('asset', () => {
  it('serves assets from the root, where the site lives', () => {
    expect(BASE_PATH).toBe('');
    expect(asset('/images/vaultie-trailer.jpg')).toBe('/images/vaultie-trailer.jpg');
  });

  it('rejects relative paths', () => {
    expect(() => asset('images/x.jpg')).toThrow(/start with "\/"/);
  });
});
