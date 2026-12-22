import { LinkedinLogoIcon } from '@phosphor-icons/react/dist/ssr';
import type { ReactNode } from 'react';
import {
  siGeeksforgeeks,
  siGithub,
  siHackernoon,
  siHackerrank,
  siMedium,
  siYoutube,
} from 'simple-icons';
import type { Platform } from '@/content';

/**
 * Logos come from simple-icons (CC0), each the brand's own mark. LinkedIn asked
 * simple-icons to drop theirs, so it comes from Phosphor (MIT), as do the interface
 * icons. Everything renders on the server: no icon code reaches the browser.
 */
function BrandMark({ path, size }: { path: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const MARKS: Record<string, { path?: string; name: string }> = {
  github: { path: siGithub.path, name: 'GitHub profile' },
  linkedin: { name: 'LinkedIn profile' },
  medium: { path: siMedium.path, name: 'Medium blog' },
  hackerrank: { path: siHackerrank.path, name: 'HackerRank profile' },
  youtube: { path: siYoutube.path, name: 'YouTube channel' },
};

/** The logo for a profile link, found by its label ("GitHub", "LinkedIn", ...). */
export function ProfileLogo({ label, size = 22 }: { label: string; size?: number }): ReactNode {
  const mark = MARKS[label.toLowerCase()];
  if (!mark) return null;
  if (!mark.path) return <LinkedinLogoIcon size={size + 4} weight="fill" aria-hidden="true" />;
  return <BrandMark path={mark.path} size={size} />;
}

/** What a logo-only profile link is called, such as "GitHub profile". */
export function profileName(label: string): string {
  return MARKS[label.toLowerCase()]?.name ?? label;
}

const PLATFORM_MARKS: Record<Platform, string> = {
  medium: siMedium.path,
  hackernoon: siHackernoon.path,
  geeksforgeeks: siGeeksforgeeks.path,
};

/** The logo of the site an article is on. */
export function PlatformLogo({ platform, size = 18 }: { platform: Platform; size?: number }) {
  return <BrandMark path={PLATFORM_MARKS[platform]} size={size} />;
}

export function GitHubLogo({ size = 20 }: { size?: number }) {
  return <BrandMark path={siGithub.path} size={size} />;
}

export {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  CaretDownIcon,
  DiamondIcon,
  ListIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr';
