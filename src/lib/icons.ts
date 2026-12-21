import type { Metadata } from 'next';
import { asset } from './paths';

/**
 * The site's icons: the header's card mark, drawn at build time by the routes in
 * src/app (src/app/card-mark.tsx), so they follow the brand colours and can't go stale.
 * A browser tab takes the 16px one on a standard screen and the 32px one on a sharp one;
 * Google's results and Android the 192px one (Google
 * asks for a multiple of 48px); an iPhone's home screen the 180px one, which is square,
 * as iOS rounds the corners itself. Their URLs stay put: Google asks for a stable one.
 */
export const ICONS = [
  { path: '/icon-16.png', size: 16, kind: 'icon' },
  { path: '/icon-32.png', size: 32, kind: 'icon' },
  { path: '/icon-192.png', size: 192, kind: 'icon' },
  { path: '/apple-touch-icon.png', size: 180, kind: 'apple' },
] as const;

export type Icon = (typeof ICONS)[number];

/** Below 32px the initials blur into a smudge, so the smallest icon is the two cards alone. */
export const showsInitials = (icon: Icon) => icon.size >= 32;

/** The icon drawn at a path; a route asking for one that isn't listed fails the build. */
export function iconAt(path: string): Icon {
  const icon = ICONS.find((entry) => entry.path === path);
  if (!icon) throw new Error(`No icon is listed at ${path}`);
  return icon;
}

/** The icons for the layout's metadata, with the base path. */
export function siteIcons(): NonNullable<Metadata['icons']> {
  const links = (kind: Icon['kind']) =>
    ICONS.filter((icon) => icon.kind === kind).map((icon) => ({
      url: asset(icon.path),
      sizes: `${String(icon.size)}x${String(icon.size)}`,
      type: 'image/png',
    }));
  return { icon: links('icon'), apple: links('apple') };
}
