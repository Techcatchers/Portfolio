import { describe, expect, it } from 'vitest';
import { profile } from '@/content';
import { personJsonLd, serializeJsonLd, SITE_URL } from './structured-data';

describe('personJsonLd', () => {
  it('describes the profile as a schema.org Person', () => {
    const data = personJsonLd(profile);
    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.name,
      jobTitle: profile.title,
      url: SITE_URL,
    });
    expect(data.image).toBe('https://techcatchers.github.io/Portfolio/images/rishabh.jpg');
    expect(data.sameAs).toContain('https://github.com/techcatchers');
    expect(data.knowsAbout).toContain('Python');
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" so content cannot close the script tag', () => {
    const json = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});
