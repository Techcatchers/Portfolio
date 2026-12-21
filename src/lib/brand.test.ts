import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRAND, tokenName } from './brand';

describe('tokenName', () => {
  it('turns a key into its CSS token', () => {
    expect(tokenName('lime')).toBe('--color-lime');
    expect(tokenName('feltDeep')).toBe('--color-felt-deep');
    expect(tokenName('inkMuted')).toBe('--color-ink-muted');
  });
});

describe('BRAND', () => {
  it('matches the design tokens in globals.css', () => {
    const css = readFileSync('src/app/globals.css', 'utf8');
    for (const [key, value] of Object.entries(BRAND)) {
      expect(css, key).toContain(`${tokenName(key)}: ${value};`);
    }
  });
});
