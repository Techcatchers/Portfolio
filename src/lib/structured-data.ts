import type { Profile, Project, Role } from '@/content';

export const SITE_URL = 'https://techcatchers.github.io/';

const PERSON_ID = `${SITE_URL}#person`;
const WEBSITE_ID = `${SITE_URL}#website`;

/** An absolute URL for a site asset path such as `/images/x.jpg`. */
const absolute = (path: string) => `${SITE_URL}${path.replace(/^\//, '')}`;

/** A video's `m:ss` length as ISO 8601, e.g. `1:00` → `PT1M0S`. */
export function isoDuration(length: string): string {
  const [minutes = '0', seconds = '0'] = length.split(':');
  return `PT${String(Number(minutes))}M${String(Number(seconds))}S`;
}

/** The platforms a project's store links put it on. */
function platforms(project: Project): string[] {
  const found: string[] = [];
  if (project.links.some((link) => link.href.startsWith('https://play.google.com/'))) {
    found.push('Android');
  }
  if (project.links.some((link) => link.href.startsWith('https://apps.apple.com/'))) {
    found.push('iOS');
  }
  return found;
}

/** schema.org Person, so search engines and AI agents read the profile without the page's script. */
export function personJsonLd(profile: Profile, roles: readonly Role[] = []) {
  const current = roles.find((role) => role.end === null);
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profile.name,
    jobTitle: profile.title,
    url: SITE_URL,
    image: absolute('/images/rishabh.jpg'),
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
    ...(current && { worksFor: { '@type': 'Organization', name: current.org } }),
    sameAs: profile.socials.map((social) => social.href),
    knowsAbout: profile.skills.flatMap((group) => group.items),
  };
}

/** schema.org VideoGame for a project with `game` details, credited to me. */
export function gameJsonLd(project: Project) {
  if (!project.game) throw new Error(`${project.id} has no game details`);
  const store = project.links.find((link) =>
    /^https:\/\/(?:play\.google|apps\.apple)\.com\//.test(link.href),
  );
  const { video } = project;
  const onPlatforms = platforms(project);
  return {
    '@type': 'VideoGame',
    '@id': `${SITE_URL}#${project.id}`,
    name: project.name,
    description: project.summary,
    ...(store && { url: store.href }),
    ...(video && { image: absolute(video.poster) }),
    author: { '@id': PERSON_ID },
    genre: project.game.genre,
    playMode: project.game.playModes,
    applicationCategory: 'GameApplication',
    ...(onPlatforms.length > 0 && { gamePlatform: onPlatforms, operatingSystem: onPlatforms }),
    // Google needs a video's upload time, so the trailer is described only once we have it.
    ...(video?.uploaded && {
      trailer: {
        '@type': 'VideoObject',
        name: video.title,
        description: project.summary,
        thumbnailUrl: absolute(video.poster),
        uploadDate: video.uploaded,
        duration: isoDuration(video.duration),
        embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
      },
    }),
  };
}

/**
 * schema.org WebSite, whose name Google shows above the page's address in its results.
 * Without it, a github.io site is labelled "GitHub". The other names are ones Google may
 * use instead: what people search for, then the address.
 */
export function websiteJsonLd(profile: Profile) {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: profile.name,
    alternateName: [`${profile.name} Portfolio`, new URL(SITE_URL).hostname],
    publisher: { '@id': PERSON_ID },
  };
}

/**
 * The page's structured data, one linked graph: a ProfilePage (Google's type for a
 * person's own page) whose main entity is me, the site it's on, and each game I made,
 * credited to me. `search` is the page's title and description, as in its meta tags.
 */
export function siteJsonLd({
  profile,
  roles,
  projects,
  search,
}: {
  profile: Profile;
  roles: readonly Role[];
  projects: readonly Project[];
  search: { title: string; description: string };
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}#page`,
        url: SITE_URL,
        name: search.title,
        description: search.description,
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': PERSON_ID },
      },
      websiteJsonLd(profile),
      personJsonLd(profile, roles),
      ...projects.filter((project) => project.game).map(gameJsonLd),
    ],
  };
}

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so content can't close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
