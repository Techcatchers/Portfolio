import type { Profile } from '@/content';

export const SITE_URL = 'https://techcatchers.github.io/Portfolio/';

/** schema.org Person, so search engines and AI agents read the profile without the page's script. */
export function personJsonLd(profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.title,
    url: SITE_URL,
    image: `${SITE_URL}images/rishabh.jpg`,
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressCountry: 'IN' },
    sameAs: profile.socials.map((social) => social.href),
    knowsAbout: profile.skills.flatMap((group) => group.items),
  };
}

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so content can't close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
