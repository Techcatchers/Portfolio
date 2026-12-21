import { describe, expect, it } from 'vitest';
import { experience, profile, projects } from '@/content';
import {
  gameJsonLd,
  isoDuration,
  personJsonLd,
  serializeJsonLd,
  SITE_URL,
  siteJsonLd,
} from './structured-data';

const vaultie = projects.find((project) => project.id === 'vaultie-trades');
if (!vaultie) throw new Error('Vaultie Trades is missing from projects.json');

describe('personJsonLd', () => {
  it('describes the profile as a schema.org Person, at its current employer', () => {
    const data = personJsonLd(profile, experience);
    expect(data).toMatchObject({
      '@type': 'Person',
      '@id': `${SITE_URL}#person`,
      name: profile.name,
      jobTitle: profile.title,
      url: SITE_URL,
      worksFor: { '@type': 'Organization', name: 'AuxoAI' },
    });
    expect(data.image).toBe('https://techcatchers.github.io/Portfolio/images/rishabh.jpg');
    expect(data.sameAs).toContain('https://github.com/techcatchers');
    expect(data.knowsAbout).toContain('Python');
  });

  it('leaves out the employer when no role is current', () => {
    const past = experience.map((role) => ({ ...role, end: role.end ?? '2026-01' }));
    expect(personJsonLd(profile, past)).not.toHaveProperty('worksFor');
    expect(personJsonLd(profile)).not.toHaveProperty('worksFor');
  });
});

describe('gameJsonLd', () => {
  it('describes Vaultie Trades as a VideoGame by me, on Android, with its trailer', () => {
    expect(gameJsonLd(vaultie)).toEqual({
      '@type': 'VideoGame',
      '@id': `${SITE_URL}#vaultie-trades`,
      name: 'Vaultie Trades: Card Tycoon',
      description: vaultie.summary,
      url: 'https://play.google.com/store/apps/details?id=com.b2business.game',
      image: `${SITE_URL}images/vaultie-trailer.jpg`,
      author: { '@id': `${SITE_URL}#person` },
      genre: 'Card game',
      playMode: ['SinglePlayer', 'MultiPlayer'],
      applicationCategory: 'GameApplication',
      gamePlatform: ['Android'],
      operatingSystem: ['Android'],
      trailer: {
        '@type': 'VideoObject',
        name: 'Vaultie Trades: Card Tycoon trailer',
        description: vaultie.summary,
        thumbnailUrl: `${SITE_URL}images/vaultie-trailer.jpg`,
        uploadDate: '2026-11-09T12:19:03+00:00',
        duration: 'PT1M0S',
        embedUrl: 'https://www.youtube-nocookie.com/embed/QDVE9UOqQV4',
      },
    });
  });

  it('adds iOS once there is an App Store link, and no trailer without its upload date', () => {
    const video = vaultie.video && { ...vaultie.video, uploaded: undefined };
    const data = gameJsonLd({
      ...vaultie,
      video,
      links: [...vaultie.links, { label: 'App Store', href: 'https://apps.apple.com/app/id1' }],
    });
    expect(data.gamePlatform).toEqual(['Android', 'iOS']);
    expect(data).not.toHaveProperty('trailer');
  });

  it('describes only games, with no store or video when there are none', () => {
    expect(() => gameJsonLd({ ...vaultie, game: undefined })).toThrow(/no game details/);
    const bare = gameJsonLd({ ...vaultie, links: [], video: undefined });
    for (const key of ['url', 'image', 'gamePlatform', 'trailer']) {
      expect(bare).not.toHaveProperty(key);
    }
  });
});

describe('siteJsonLd', () => {
  it('links a ProfilePage, me and my game in one graph', () => {
    const data = siteJsonLd({ profile, roles: experience, projects });
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@graph'][0]).toEqual({
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}#page`,
      url: SITE_URL,
      name: `${profile.name}, ${profile.title}`,
      mainEntity: { '@id': `${SITE_URL}#person` },
    });
    expect(data['@graph'].map((node) => node['@type'])).toEqual([
      'ProfilePage',
      'Person',
      'VideoGame',
    ]);
  });
});

describe('isoDuration', () => {
  it.each([
    ['1:00', 'PT1M0S'],
    ['0:45', 'PT0M45S'],
    ['12:05', 'PT12M5S'],
  ])('turns %s into %s', (length, iso) => {
    expect(isoDuration(length)).toBe(iso);
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" so content cannot close the script tag', () => {
    const json = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});
