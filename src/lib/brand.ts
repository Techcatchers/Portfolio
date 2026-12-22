/**
 * The design tokens the link-preview image uses, as plain values: the image is drawn at
 * build time, outside the browser, where CSS variables don't exist. A test keeps each
 * one equal to its `--color-*` token in `@theme` (globals.css).
 */
export const BRAND = {
  felt: '#0f3d2e',
  feltDeep: '#0b3125',
  night: '#072419',
  lamp: '#236c50',
  lampMid: '#175741',
  line: '#23573f',
  mist: '#d7e8de',
  card: '#ffffff',
  rule: '#e1e8e3',
  ink: '#17201b',
  inkMuted: '#4a5a50',
  lime: '#c4f041',
  onLime: '#0f3d2e',
} as const;

/** The CSS token a brand colour mirrors: `feltDeep` is `--color-felt-deep`. */
export function tokenName(key: string): string {
  return `--color-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}
