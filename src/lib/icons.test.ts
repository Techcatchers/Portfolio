import { describe, expect, it } from 'vitest';
import { ICONS, iconAt, showsInitials, siteIcons } from './icons';

describe('the site icons', () => {
  it('give a tab, Google and an iPhone each a size they use', () => {
    expect(ICONS.map((icon) => [icon.path, icon.size])).toEqual([
      ['/icon-16.png', 16],
      ['/icon-32.png', 32],
      ['/icon-192.png', 192],
      ['/apple-touch-icon.png', 180],
    ]);
    // Google shows a favicon only at a multiple of 48px.
    expect(ICONS.some((icon) => icon.kind === 'icon' && icon.size % 48 === 0)).toBe(true);
  });

  it('leave the initials off only the 16px icon, where they would blur', () => {
    expect(ICONS.filter((icon) => !showsInitials(icon)).map((icon) => icon.size)).toEqual([16]);
  });

  it('find the icon a route draws, and refuse one that is not listed', () => {
    expect(iconAt('/apple-touch-icon.png')).toMatchObject({ size: 180, kind: 'apple' });
    expect(() => iconAt('/favicon.ico')).toThrow('No icon is listed at /favicon.ico');
  });

  it('list each icon for the page head as a PNG with its size, under the base path', () => {
    expect(siteIcons()).toEqual({
      icon: [
        { url: '/icon-16.png', sizes: '16x16', type: 'image/png' },
        { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    });
  });
});
