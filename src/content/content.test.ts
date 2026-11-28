// cspell:ignore printo inkmonk (client names this test keeps off the site)
import { describe, expect, it } from 'vitest';
import achievementsJson from '@content/achievements.json';
import archiveJson from '@content/archive.json';
import experienceJson from '@content/experience.json';
import profileJson from '@content/profile.json';
import projectsJson from '@content/projects.json';
import writingJson from '@content/writing.json';
import { content } from '.';
import { experienceSchema, hrefSchema, projectsSchema } from './schema';

const allText = JSON.stringify([
  profileJson,
  experienceJson,
  projectsJson,
  writingJson,
  archiveJson,
  achievementsJson,
]);

describe('content files', () => {
  it('all pass their schemas', () => {
    expect(content.profile.name).toBe('Rishabh Agrawal');
    expect(content.experience.length).toBeGreaterThan(0);
    expect(content.projects.length).toBeGreaterThan(0);
  });

  it('keep the CV link that the owner updates in Google Drive', () => {
    expect(content.profile.cvUrl).toBe('https://bit.ly/rishabh-cv-may19');
  });

  it('feature Vaultie Trades', () => {
    expect(content.projects.find((p) => p.featured)?.id).toBe('vaultie-trades');
  });
});

/**
 * Editorial rules decided with the owner. They are tests so that no edit,
 * by a person or an AI agent, can quietly break them.
 */
describe('editorial rules', () => {
  it('never show headcount-reduction figures', () => {
    expect(allText).not.toMatch(/headcount|QA team|20 people|20 → 3/i);
  });

  it('never name clients of past employers', () => {
    expect(allText).not.toMatch(/printo|inkmonk/i);
  });

  it('keep the phone number off the site', () => {
    expect(allText).not.toMatch(/\+91|7275396375/);
  });

  it('use no em dashes or en dashes in copy', () => {
    expect(allText).not.toMatch(/[—–]/);
  });

  it('never hard-code years of experience: they are filled from careerStart', () => {
    expect(content.profile.summary).toContain('{years}');
    expect(allText).not.toMatch(/\b\d+\+? years (shipping|of experience|in production)/i);
  });

  it('keep the 2016 app flow in the Vaultie Trades story, in order', () => {
    const steps = content.projects.find((p) => p.featured)?.timeline?.map((s) => s.when);
    expect(steps).toEqual(['2010', '2012', '2016', '2022', 'Oct 2026', 'Nov 2026']);
  });

  it('show the trailer through the facade, not a bare link', () => {
    const vaultie = content.projects.find((p) => p.featured);
    expect(vaultie?.video?.youtubeId).toBe('QDVE9UOqQV4');
    expect(vaultie?.links.some((l) => l.href.includes('youtu'))).toBe(false);
  });

  it('carry over every article and freelance project from the old site', () => {
    expect(content.writing.articles).toHaveLength(7);
    expect(content.archive.map((item) => item.id)).toEqual(
      expect.arrayContaining(['dr-assist', 'tales-for-life', 'doodle-live', 'buddies']),
    );
  });

  it('credit co-written work honestly', () => {
    const sdks = content.projects.find((p) => p.id === 'dietpixels-sdks');
    expect(sdks?.credit).toBe('team');
    expect(sdks?.highlights.join(' ')).toMatch(/co-wrote/);
  });
});

describe('schema rules', () => {
  const role = {
    id: 'a',
    role: 'Engineer',
    org: 'Org',
    start: '2024-01',
    end: '2024-06',
    summary: 'Did things.',
    highlights: ['One thing.'],
    stack: [],
    links: [],
    quest: { tab: 'Engineer', tabOrg: 'Org', xp: 50 },
  };

  it('accepts real URLs and placeholders as links, nothing else', () => {
    expect(hrefSchema.safeParse('https://example.com').success).toBe(true);
    expect(hrefSchema.safeParse('[ARXIV_URL]').success).toBe(true);
    expect(hrefSchema.safeParse('javascript:alert(1)').success).toBe(false);
    expect(hrefSchema.safeParse('ftp://example.com').success).toBe(false);
    expect(hrefSchema.safeParse('todo').success).toBe(false);
  });

  it('rejects duplicate ids', () => {
    const result = experienceSchema.safeParse([
      role,
      { ...role, start: '2023-01', end: '2023-06' },
    ]);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toMatch(/Duplicate id/);
  });

  it('rejects a role that ends before it starts', () => {
    const result = experienceSchema.safeParse([{ ...role, end: '2023-01' }]);
    expect(result.error?.issues[0]?.message).toMatch(/Ends before it starts/);
  });

  it('requires roles newest first', () => {
    const older = { ...role, id: 'b', start: '2020-01', end: '2020-06' };
    const result = experienceSchema.safeParse([older, role]);
    expect(result.error?.issues[0]?.message).toMatch(/newest first/);
  });

  it('requires exactly one featured project', () => {
    const project = {
      id: 'p',
      name: 'P',
      kind: 'Kind',
      summary: 'Summary.',
      highlights: [],
      stack: [],
      featured: false,
      links: [],
    };
    expect(projectsSchema.safeParse([project]).success).toBe(false);
    expect(projectsSchema.safeParse([{ ...project, featured: true }]).success).toBe(true);
  });
});
