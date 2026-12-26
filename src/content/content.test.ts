// cspell:ignore printo inkmonk (client names this test keeps off the site)
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import achievementsJson from '@content/achievements.json';
import archiveJson from '@content/archive.json';
import experienceJson from '@content/experience.json';
import profileJson from '@content/profile.json';
import projectsJson from '@content/projects.json';
import publicationsJson from '@content/publications.json';
import siteJson from '@content/site.json';
import writingJson from '@content/writing.json';
import { content } from '.';
import {
  archiveSchema,
  experienceSchema,
  hrefSchema,
  projectsSchema,
  writingSchema,
} from './schema';

const allText = JSON.stringify([
  profileJson,
  experienceJson,
  projectsJson,
  publicationsJson,
  writingJson,
  archiveJson,
  achievementsJson,
  siteJson,
]);

describe('content files', () => {
  it('all pass their schemas', () => {
    expect(content.profile.name).toBe('Rishabh Agrawal');
    expect(content.experience.length).toBeGreaterThan(0);
    expect(content.projects.length).toBeGreaterThan(0);
  });

  it('lead a role card with a result, never with the name of a tool', () => {
    for (const role of content.experience) {
      if (role.card.stat) expect(role.card.stat, role.id).toMatch(/\d/);
    }
  });

  it('spell the city one way everywhere on the page', () => {
    // The search tags, which the page never shows, carry the older spelling too.
    const onThePage = { ...content, site: { ...content.site, search: undefined } };
    expect(JSON.stringify(onThePage)).not.toContain('Bangalore');
  });

  it('link every achievement to a role in Experience', () => {
    const roles = new Set(content.experience.map((role) => role.id));
    for (const item of content.achievements) expect(roles, item.id).toContain(item.role);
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
    expect(content.site.search.description).toContain('{years}');
    expect(content.site.about.join(' ')).toMatch(/\{years\}\+\s+years/);
    expect(allText).not.toMatch(/\b\d+\+? years (shipping|of experience|in production)/i);
  });

  it('tell search engines the words people search with my name', () => {
    const { title, description } = content.site.search;
    for (const text of [title, description]) {
      expect(text).toContain(content.profile.name);
      expect(text).toMatch(/portfolio/i);
      expect(text).toMatch(/backend/i);
      expect(text).toMatch(/\bAI engineer/i);
      // The page says Bengaluru, and many people still search for Bangalore.
      expect(text).toContain('Bangalore');
    }
    expect(description).toContain('Bengaluru');
    // Once each: repeating a word for search engines counts as spam.
    expect(description.match(/portfolio/gi)).toHaveLength(1);
  });

  it('keep the 2016 app flow in the Vaultie Trades story, in order', () => {
    const steps = content.projects.find((p) => p.featured)?.timeline?.map((s) => s.when);
    expect(steps).toEqual(['2010', '2012', '2016', '2022', 'Oct 2026', 'Nov 2026']);
  });

  it('show the trailer through the facade, not a bare link', () => {
    const vaultie = content.projects.find((p) => p.featured);
    expect(vaultie?.video?.youtubeId).toBe('-lkOjXBaiF8');
    expect(vaultie?.links.some((l) => l.href.includes('youtu'))).toBe(false);
  });

  it('carry over the articles and freelance projects from the old site', () => {
    expect(content.writing.articles).toHaveLength(6);
    expect(content.archive.map((item) => item.id)).toEqual(
      expect.arrayContaining(['dr-assist', 'doodle-live', 'buddies']),
    );
  });

  it('list GraphQL under Backend skills, as the LinkedIn bio has it', () => {
    const backend = content.profile.skills.find((area) => area.group === 'Backend');
    expect(backend?.items).toContain('GraphQL');
  });

  it('keep no awards list: a contest result is a badge on its project card', () => {
    expect(content.profile).not.toHaveProperty('awards');
    expect(content.archive.map((item) => item.badge).filter(Boolean)).toEqual([
      'Chingu: 2nd best',
      'TCS Inframind 2018',
    ]);
  });

  it('leave out the mean, median and mode article, which the owner dropped', () => {
    expect(content.writing.articles.some((a) => a.href.includes('mean-median-mode'))).toBe(false);
  });

  it('date every article, newest first', () => {
    const dates = content.writing.articles.map((article) => article.published);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('name the TCS Inframind contest, 2018, in the Slack bot and its write-up', () => {
    const bot = content.archive.find((item) => item.id === 'geeksters');
    expect(bot?.year).toBe(2018);
    expect(bot?.summary).toMatch(/TCS Inframind 2018/);
    const article = content.writing.articles.find((a) => a.href.includes('slackbot'));
    expect(article?.summary).toMatch(/TCS Inframind/);
    // A team of 2 built it, and both places say so; the article names the bot, and the
    // card links the article as its write-up.
    expect(bot?.summary).toMatch(/team of 2/);
    expect(article?.summary).toMatch(/^Geeksters, .*my team of 2 built/);
    expect(bot?.links.find((link) => link.label === 'Write-up')?.href).toBe(article?.href);
  });

  it('lead with the paper, with its title and status as the resume gives them', () => {
    const [paper] = content.publications;
    expect(paper?.title).toBe('A Deterministic Replay Engine for LLM-Generated Web Tests');
    expect(paper?.subtitle).toBe('Zero Regression at Automated-Test Speed');
    expect(paper?.status).toBe('Under review, 2026');
    expect(paper?.credit).toBe('solo');
    expect(content.projects.some((p) => /replay engine/i.test(p.name))).toBe(false);
  });

  it('feature Supreme Lead, the open-source project from December 2026', () => {
    const supreme = content.projects.find((p) => p.id === 'supreme-lead');
    expect(supreme?.credit).toBe('solo');
    expect(supreme?.links.map((l) => l.href)).toContain(
      'https://github.com/Techcatchers/Supreme-Lead',
    );
  });

  it('show the replay engine once, in the paper, not again as an achievement', () => {
    expect(content.achievements.some((a) => /regression/i.test(a.value))).toBe(false);
  });

  it('put the repository last on every card, after where to use or see the work', () => {
    const cards = [...content.projects, ...content.experience, ...content.archive];
    for (const card of cards) {
      const labels = card.links.map((link) => link.label);
      const repos = card.links.filter((link) => link.href.startsWith('https://github.com/'));
      // A repository is always called Repository, and nothing follows it.
      for (const repo of repos) expect(repo.label, labels.join(', ')).toBe('Repository');
      if (repos.length > 0) expect(labels.at(-1), labels.join(', ')).toBe('Repository');
    }
  });

  it('play the old demos on the page: Doodle Live, Buddies and Geeksters, each linked once', () => {
    const demos = content.archive.filter((item) => item.video);
    expect(demos.map((item) => item.id).sort()).toEqual(['buddies', 'doodle-live', 'geeksters']);
    for (const item of demos) {
      const id = item.video?.youtubeId ?? '';
      expect(
        item.links.some((link) => link.href.includes(id)),
        item.id,
      ).toBe(false);
    }
  });

  it('open every Earlier projects card with a picture: its demo, or else a screenshot', () => {
    for (const item of content.archive) {
      const picture = item.video?.poster ?? item.screenshot?.src;
      expect(picture, item.id).toBeDefined();
      expect(existsSync(`public${picture ?? ''}`), item.id).toBe(true);
    }
    const shots = content.archive.filter((item) => item.screenshot).map((item) => item.id);
    expect(shots).toEqual(['dr-assist']);
  });

  it('keep the top line of each project card to one line on a 320px phone', () => {
    for (const project of content.projects.filter((p) => !p.featured)) {
      expect(project.kind.length, project.id).toBeLessThanOrEqual(26);
    }
  });

  it('give every project card two points under its summary, so the cards match', () => {
    for (const card of [...content.projects, ...content.archive]) {
      expect(card.highlights, card.id).toHaveLength(2);
    }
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
    card: { stat: '2×', statLabel: 'faster', points: ['One thing.'] },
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

  it('lets a role card go without a result, but never with half of one', () => {
    const points = ['One thing.'];
    const parse = (card: object) => experienceSchema.safeParse([{ ...role, card }]);
    expect(parse({ points }).success).toBe(true);
    expect(parse({ stat: '2×', points }).success).toBe(false);
    expect(parse({ statLabel: 'faster', points }).success).toBe(false);
  });

  it('requires articles newest first, each with a full date', () => {
    const article = {
      title: 'T',
      publisher: 'P',
      platform: 'medium',
      summary: 'S.',
      href: 'https://example.com/',
    };
    const older = { ...article, published: '2019-01-14' };
    const newer = { ...article, published: '2023-12-01' };
    const base = { stats: [{ value: '1', label: 'L', link: { label: 'L', href: '[X]' } }] };
    expect(writingSchema.safeParse({ ...base, articles: [newer, older] }).success).toBe(true);
    const wrongOrder = writingSchema.safeParse({ ...base, articles: [older, newer] });
    expect(wrongOrder.error?.issues[0]?.message).toMatch(/newest first/);
    const noDay = writingSchema.safeParse({
      ...base,
      articles: [{ ...article, published: '2023-12' }],
    });
    expect(noDay.error?.issues[0]?.message).toMatch(/YYYY-MM-DD/);
  });

  it('needs the site of every article, for its logo', () => {
    const result = writingSchema.safeParse({
      stats: [{ value: '1', label: 'L' }],
      articles: [
        {
          title: 'T',
          publisher: 'P',
          platform: 'myspace',
          published: '2019-01-14',
          summary: 'S.',
          href: 'https://example.com/',
        },
      ],
    });
    expect(result.error?.issues[0]?.path).toEqual(['articles', 0, 'platform']);
  });

  it('requires roles newest first', () => {
    const older = { ...role, id: 'b', start: '2020-01', end: '2020-06' };
    const result = experienceSchema.safeParse([older, role]);
    expect(result.error?.issues[0]?.message).toMatch(/newest first/);
  });

  it('gives an Earlier projects card a demo or a screenshot, never both', () => {
    const item = {
      id: 'a',
      name: 'A',
      year: 2019,
      summary: 'S.',
      highlights: ['One.', 'Two.'],
      stack: [],
      links: [],
    };
    const video = {
      youtubeId: 'iy4ubzKB9iE',
      title: 'T',
      duration: '2:03',
      poster: '/images/a.jpg',
    };
    const screenshot = { src: '/images/a.jpg', alt: 'A' };
    expect(archiveSchema.safeParse([{ ...item, video }]).success).toBe(true);
    expect(archiveSchema.safeParse([{ ...item, screenshot }]).success).toBe(true);
    const both = archiveSchema.safeParse([{ ...item, video, screenshot }]);
    expect(both.error?.issues[0]?.message).toMatch(/demo or a screenshot/);
    const onePoint = archiveSchema.safeParse([{ ...item, highlights: ['One.'] }]);
    expect(onePoint.success).toBe(false);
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
