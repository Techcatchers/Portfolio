import { createHash } from 'node:crypto';
import type { Profile, Publication } from '@/content';
import { yearsSince } from './dates';

/** The link-preview image, drawn by src/app/og.png/route.tsx at build time. */
export const PREVIEW_IMAGE = { path: 'og.png', width: 1200, height: 630, type: 'image/png' };

/**
 * The image's design. Change it when the drawing changes, so the URL does too and
 * LinkedIn, X and WhatsApp fetch the new one (2026-12-22: the dealt hand).
 */
export const PREVIEW_LOOK = 'dealt-hand';

/** Initials from a name: "Rishabh Agrawal" is "RA". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * What the link-preview image says, for a quick read in a feed: who, what, how long,
 * where, the paper, and the three numbers from the hero card. All from the content
 * files, so the image changes when they do.
 */
export function previewFacts(profile: Profile, papers: readonly Publication[], now: Date) {
  const paper = papers[0];
  return {
    name: profile.name,
    initials: initialsOf(profile.name),
    role: `${profile.title} · ${String(yearsSince(profile.careerStart, now))}+ years`,
    headline: profile.headline,
    place: `${profile.location} · ${profile.availability}`,
    paper: paper && {
      label: ['Paper', paper.status, paper.credit === 'solo' ? 'Solo author' : 'Co-authored'].join(
        ' · ',
      ),
      title: paper.title,
    },
    stats: profile.stats,
  };
}

/**
 * The preview image for the page's metadata. Its URL carries a hash of what the image
 * says, so LinkedIn, X and WhatsApp fetch it again when that changes instead of showing
 * a stale copy from their cache. The path is relative: it resolves against metadataBase,
 * which includes the base path.
 */
export function previewImage(profile: Profile, papers: readonly Publication[], now: Date) {
  const facts = previewFacts(profile, papers, now);
  const version = createHash('sha256')
    .update(JSON.stringify({ look: PREVIEW_LOOK, facts }))
    .digest('hex')
    .slice(0, 10);
  return {
    url: `${PREVIEW_IMAGE.path}?v=${version}`,
    width: PREVIEW_IMAGE.width,
    height: PREVIEW_IMAGE.height,
    type: PREVIEW_IMAGE.type,
    alt: `${profile.name}, ${profile.title}: ${profile.headline}`,
  };
}
