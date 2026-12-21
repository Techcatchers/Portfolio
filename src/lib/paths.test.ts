import { describe, expect, it } from 'vitest';
import { asset, BASE_PATH } from './paths';

describe('asset', () => {
  it('serves assets under the base path', () => {
    expect(BASE_PATH).toBe('/Portfolio');
    expect(asset('/images/vaultie-trailer.jpg')).toBe('/Portfolio/images/vaultie-trailer.jpg');
  });

  it('rejects relative paths', () => {
    expect(() => asset('images/x.jpg')).toThrow(/start with "\/"/);
  });
});
