import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Research } from '@/components/site/Research';
import { careerProgress, fillYears, monthKey, monthStart } from '@/lib/career';
import {
  achievements,
  archive,
  experience,
  profile,
  projects,
  publications,
  site,
  writing,
} from '@/content';
import legacyBlogsJson from '../../legacy/data/blogs.json';
import HomePage from './page';

const region = (name: string | RegExp) => within(screen.getByRole('region', { name }));

/**
 * The old site's article list, matched by a distinctive word from each title. The owner
 * dropped the mean, median and mode article (2026-11-28: "looks too naive").
 */
const DROPPED = 'finding-mean-median-mode';
const legacyBlogs = legacyBlogsJson
  .filter((blog) => !blog.link.includes(DROPPED))
  .map((blog) => ({
    link: blog.link,
    match:
      ['7x', 'Slackbot', 'Chingu', 'Bitly', 'Keyboard'].find((word) =>
        blog.title.toLowerCase().includes(word.toLowerCase()),
      ) ?? blog.title,
  }));

describe('home page', () => {
  beforeEach(() => {
    render(<HomePage />);
  });

  it('runs top to bottom in the approved order: the paper straight after the hero', () => {
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      'Research',
      'Achievements',
      'Experience',
      'Skills',
      'Projects',
      'Writing',
      'About me',
      site.contact.heading,
    ]);
    const sections = [...document.querySelectorAll('main > section')].map((node) => node.id);
    expect(sections).toEqual([
      'top',
      'research',
      'achievements',
      'work',
      'skills',
      'projects',
      'writing',
    ]);
  });

  it('leads with the headline, the live years, the CV and email (GitHub is in the header)', () => {
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'I build AI agents and the backends they run on.',
    );
    const hero = region(profile.headline);
    const intro = hero.getByText(/^I've built backends for \d+\+ years and scaled them/);
    expect(intro).toHaveTextContent(/run end-to-end tests with zero LLM cost on replays in CI\.$/);
    // The card says where I am, so the intro doesn't say it again.
    expect(intro).not.toHaveTextContent(/Bengaluru|Bangalore|India|remote|hybrid/i);
    expect(screen.queryByText(/\{years\}/)).not.toBeInTheDocument();
    expect(hero.getByRole('link', { name: 'Get CV' })).toHaveAttribute('href', profile.cvUrl);
    expect(hero.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      `mailto:${profile.email}`,
    );
    expect(hero.queryByRole('link', { name: /GitHub/ })).not.toBeInTheDocument();
    expect(hero.getByRole('link', { name: 'Read the paper' })).toHaveAttribute('href', '#research');
    expect(hero.getByRole('img', { name: profile.name })).toHaveAttribute(
      'src',
      '/images/rishabh.jpg',
    );
    // The photo is a playing card: my name and title on it, no numbers (they're further
    // down, each shown once), and the initials in two corners, hidden from screen readers.
    expect(hero.getByText(profile.title)).toBeInTheDocument();
    const place = hero.getByText(profile.location, { exact: false });
    expect(place).toHaveTextContent(`${profile.location}${profile.availability}`);
    expect(place.closest('.hero-card')).not.toBeNull();
    for (const stat of profile.stats) {
      expect(hero.queryByText(stat.label)).not.toBeInTheDocument();
    }
    const corners = document.querySelectorAll('#top .pc-index');
    expect([...corners].map((corner) => corner.textContent)).toEqual(['RA', 'RA']);
    for (const corner of corners) expect(corner).toHaveAttribute('aria-hidden', 'true');
  });

  it('keeps GitHub in the header, and the CV out of it', () => {
    const header = within(screen.getByRole('banner'));
    expect(header.getAllByRole('link', { name: /GitHub/ }).length).toBeGreaterThanOrEqual(2);
    expect(header.queryByRole('link', { name: 'Get CV' })).not.toBeInTheDocument();
    expect(header.getByRole('link', { name: profile.name })).toHaveAttribute('href', '#top');
  });

  it('leads with the paper, with no venue yet and its arXiv button dashed until known', () => {
    const research = region('Research');
    expect(
      research.getByRole('heading', { level: 3, name: /Deterministic Replay/ }),
    ).toBeInTheDocument();
    expect(research.getByText('Zero Regression at Automated-Test Speed')).toBeInTheDocument();
    expect(research.getByText('Under review, 2026 · Solo author')).toBeInTheDocument();
    expect(research.getByText('tokens saved so far')).toBeInTheDocument();
    expect(screen.queryByText(/venue/i)).not.toBeInTheDocument();
    // The button is there, dashed, and goes nowhere until the link exists.
    const arxiv = research.getByText('Read on arXiv');
    expect(arxiv.closest('[data-placeholder]')).toHaveAttribute('data-placeholder', 'ARXIV_URL');
    expect(arxiv.closest('a')).toBeNull();
    expect(research.queryByRole('link', { name: /arXiv/ })).not.toBeInTheDocument();
  });

  it('tells how the replay engine works in three steps, in words as well as the drawing', () => {
    const story = within(screen.getByRole('group', { name: 'How the replay engine works' }));
    const steps = story.getAllByRole('listitem');
    expect(steps.map((step) => step.querySelector('strong')?.textContent)).toEqual(
      publications[0]?.howItWorks?.map((step, index) => `${String(index + 1)}. ${step.title}`),
    );
    for (const drawing of document.querySelectorAll('.mock, .story-meters, .story-rail')) {
      expect(drawing).toHaveAttribute('aria-hidden', 'true');
    }
    // A bare "2.5×" beside a time bar reads as taking longer.
    expect(document.querySelector('.meter-replay')).toHaveTextContent('Time2.5× faster');
  });

  it('deals every achievement as a card, biggest first, framed by rarity, and no awards list', () => {
    const section = region('Achievements');
    const hand = section.getByRole('list', { name: 'Achievements, biggest first' });
    const cards = within(hand).getAllByRole('article');
    expect(cards).toHaveLength(achievements.length);
    achievements.forEach((item, index) => {
      const card = cards[index] as HTMLElement;
      expect(within(card).getByText(item.value)).toBeInTheDocument();
      expect(card).toHaveAttribute('data-rarity', item.rarity);
      // A diamond in two corners, as decoration. The number is said once, in the title.
      const corners = card.querySelectorAll('.pc-index');
      expect(corners).toHaveLength(2);
      for (const corner of corners) {
        expect(corner).toHaveAttribute('aria-hidden', 'true');
        expect(corner).toHaveTextContent('');
        expect(corner.querySelector('svg')).not.toBeNull();
      }
      // Where it happened links to that role's card in Experience.
      const where = within(card).getByRole('link', { name: `${item.where} (see the role)` });
      expect(where).toHaveAttribute('href', `#role-${item.role}`);
      expect(document.getElementById(`role-${item.role}`)?.closest('#work')).not.toBeNull();
    });
    expect(screen.queryByRole('heading', { name: 'Awards' })).not.toBeInTheDocument();
    expect(screen.queryByText(/HackerRank Gold/)).not.toBeInTheDocument();
  });

  it('deals every role into one deck, newest first, the current one marked', () => {
    const deck = screen.getByRole('list', { name: 'Roles, newest first' });
    const cards = within(deck).getAllByRole('article');
    expect(cards).toHaveLength(experience.length);
    expect(cards[0]).toHaveTextContent('Nov 2025 - now');
    expect(cards[0]).toHaveClass('border-lime');
    expect(
      region('Experience').getByText(`${String(experience.length)} roles, newest first.`, {
        exact: false,
      }),
    ).toBeInTheDocument();
    // A result leads a card only when the role has one: no empty row, no filler.
    experience.forEach((role, index) => {
      const card = cards[index] as HTMLElement;
      expect(card.querySelector('.font-display')?.textContent).toBe(role.card.stat);
    });
    expect(region('Experience').getByRole('button', { name: 'Next role' })).toHaveAttribute(
      'aria-controls',
      'roles',
    );
  });

  it('features Vaultie Trades with its player, its story and the official Play badge', () => {
    const section = region('Projects');
    expect(
      section.getByRole('link', { name: 'Play Vaultie Trades: Card Tycoon trailer' }),
    ).toBeInTheDocument();
    const steps = within(
      section.getByRole('list', { name: 'Vaultie Trades: Card Tycoon timeline' }),
    ).getAllByRole('listitem');
    expect(steps.map((step) => step.firstChild?.textContent)).toEqual([
      '2010',
      '2012',
      '2016',
      '2022',
      'Oct 2026',
      'Nov 2026',
    ]);
    const badge = section.getByRole('img', { name: 'Get it on Google Play' });
    expect(badge).toHaveAttribute('width', '189');
    expect(badge.closest('a')).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.b2business.game',
    );
  });

  it('lists the other projects, crediting co-written work, with links to the code', () => {
    const deck = within(screen.getByRole('list', { name: 'More projects' }));
    expect(deck.getAllByRole('article')).toHaveLength(projects.length - 1);
    expect(deck.getByRole('link', { name: '@mobimedia/core' })).toBeInTheDocument();
    expect(deck.getByText(/I co-wrote/)).toBeInTheDocument();
    expect(
      region('Projects').getByRole('link', { name: /All (my code )?on GitHub/ }),
    ).toBeInTheDocument();
  });

  it('keeps the 2017 to 2019 work newest first, with every write-up and demo', () => {
    const list = screen.getByRole('list', { name: 'Earlier projects, 2017 to 2019' });
    const cards = within(list).getAllByRole('article');
    expect(cards).toHaveLength(archive.length);
    const years = cards.map((card) => Number(card.textContent.slice(0, 4)));
    expect(years).toEqual([...years].sort().reverse());
    for (const item of archive) {
      for (const link of item.links) {
        expect(within(list).getAllByRole('link', { name: link.label }).length).toBeGreaterThan(0);
      }
    }
    // A demo plays on its card, in the site's frame, and isn't linked again.
    for (const item of archive.filter((entry) => entry.video)) {
      const card = within(list).getByText(item.name).closest('article') as HTMLElement;
      const play = within(card).getByRole('link', { name: `Play ${item.video?.title ?? ''}` });
      expect(play.closest('.film')).not.toHaveClass('film-vaultie');
      expect(within(card).queryByRole('link', { name: 'Demo video' })).not.toBeInTheDocument();
    }
    // A card without a demo shows a screenshot in the same frame, with nothing to press.
    for (const item of archive.filter((entry) => entry.screenshot)) {
      const card = within(list).getByText(item.name).closest('article') as HTMLElement;
      const shot = within(card).getByRole('img', { name: item.screenshot?.alt ?? '' });
      expect(shot.closest('.shot')).not.toBeNull();
      expect(shot.closest('a')).toBeNull();
    }
    // Every card has its two points.
    for (const item of archive) {
      const card = within(list).getByText(item.name).closest('article') as HTMLElement;
      const points = within(card)
        .getAllByRole('listitem')
        .map((point) => point.textContent);
      expect(points).toEqual(item.highlights);
    }
    const bot = within(list).getByText('Geeksters Slack AI bot').closest('article');
    expect(within(bot as HTMLElement).getByText('TCS Inframind 2018')).toBeInTheDocument();
  });

  it('keeps every article from the old site in the page, each linked and dated', () => {
    const list = region('Writing');
    for (const old of legacyBlogs) {
      expect(list.getByRole('link', { name: new RegExp(old.match, 'i') })).toHaveAttribute(
        'href',
        old.link,
      );
    }
    expect(list.queryByRole('link', { name: /mean/i })).not.toBeInTheDocument();
    const dates = [...document.querySelectorAll('#writing time')].map((node) =>
      node.getAttribute('datetime'),
    );
    // The best ones, then the rest: each group newest first.
    expect(dates).toEqual([
      ...writing.articles.filter((a) => a.featured).map((a) => a.published),
      ...writing.articles.filter((a) => !a.featured).map((a) => a.published),
    ]);
    expect(list.getByText('Dec 2023')).toBeInTheDocument();
  });

  it('shows the three best articles, with the rest one tap away', () => {
    const more = document.querySelector('#writing details');
    expect(more).not.toHaveAttribute('open');
    expect(more?.querySelector('summary')).toHaveTextContent(/^3 more articles$/);
    expect(more?.querySelectorAll('ol > li')).toHaveLength(3);
    const shown = [...document.querySelectorAll('#writing ol > li h3')]
      .filter((title) => !more?.contains(title))
      .map((title) => title.textContent);
    expect(shown).toEqual(writing.articles.filter((a) => a.featured).map((a) => a.title));
    // The one behind the "Top 30" number above the list is among them.
    expect(shown.join()).toMatch(/slow Python programs 7x faster/);
  });

  it('sums up the writing in numbers, and gives every article its logo and an arrow', () => {
    const section = region('Writing');
    for (const stat of writing.stats) {
      expect(section.getByText(stat.value)).toBeInTheDocument();
      // Testing Library reads a non-breaking space ("Q1 2019") as a plain one.
      expect(section.getByText(stat.label.replace(/\s+/g, ' '))).toBeInTheDocument();
    }
    const rows = [...document.querySelectorAll('#writing ol > li')];
    expect(rows).toHaveLength(writing.articles.length);
    for (const row of rows) {
      // The site's logo and the arrow are decoration: the publisher and title are text.
      const icons = row.querySelectorAll('svg');
      expect(icons).toHaveLength(2);
      for (const icon of icons) expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
      expect(within(row as HTMLElement).getAllByRole('link')).toHaveLength(1);
    }
    expect(section.getAllByRole('heading', { level: 3 })).toHaveLength(writing.articles.length);
  });

  it('never renders a placeholder as a link', () => {
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href') ?? '');
    expect(hrefs.filter((href) => /\[[A-Z0-9_]+\]/.test(href))).toEqual([]);
  });

  it('puts email first in the footer, then the CV, the address as text and the profiles', () => {
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      `mailto:${profile.email}`,
    );
    expect(footer.getByRole('link', { name: 'Get CV' })).toHaveAttribute('href', profile.cvUrl);
    expect(footer.getByText(profile.email)).toBeInTheDocument();
    const profiles = within(footer.getByRole('navigation', { name: 'Find me on' }));
    expect(profiles.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      profile.socials.map((social) => social.href),
    );
    expect(profiles.getByRole('link', { name: 'GitHub profile' })).toBeInTheDocument();
    expect(profiles.getByRole('link', { name: 'YouTube channel' })).toBeInTheDocument();
    for (const link of profiles.getAllByRole('link')) {
      expect(link.querySelector('svg')).not.toBeNull();
    }
  });

  it('lists every skill as text, by area, with no ratings', () => {
    const skills = region('Skills');
    for (const area of profile.skills) {
      const term = skills.getByText(area.group, { selector: 'dt' });
      const items = within(term.nextElementSibling as HTMLElement).getAllByRole('listitem');
      expect(items.map((item) => item.textContent.replace('·', '').trim())).toEqual(area.items);
    }
    expect(skills.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('tells my story above the contact card, a paragraph at a time, where Contact links land', () => {
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('heading', { name: 'About me' })).toBeInTheDocument();
    // My years in the industry are worked out from today, like the hero's.
    const years = careerProgress(profile.careerStart, monthStart(monthKey(new Date()))).years;
    // Testing Library reads the non-breaking space in "7+ years" as a plain one.
    const paragraphs = site.about.map((text) =>
      footer.getByText(fillYears(text, years).replace(/\s+/g, ' ')),
    );
    for (const paragraph of paragraphs) expect(paragraph.closest('p')).not.toBeNull();
    expect(
      footer.getByText(`doing it professionally for ${String(years)}+ years`, { exact: false }),
    ).toBeInTheDocument();
    expect(screen.getByRole('contentinfo').textContent).not.toContain('{years}');
    const contact = document.getElementById('contact');
    expect(contact?.tagName).toBe('SECTION');
    expect(within(contact as HTMLElement).getByRole('link', { name: 'Email me' })).toBeVisible();
    for (const paragraph of paragraphs) expect(contact?.contains(paragraph)).toBe(false);
  });

  it('publishes a ProfilePage about me, my site and my game, for search engines and agents', () => {
    const json = document.querySelector('script[type="application/ld+json"]')?.textContent;
    const graph = (JSON.parse(json ?? '{}') as { '@graph': { '@type': string }[] })['@graph'];
    expect(graph.map((node) => node['@type'])).toEqual([
      'ProfilePage',
      'WebSite',
      'Person',
      'VideoGame',
    ]);
    expect(graph[2]).toMatchObject({ name: 'Rishabh Agrawal' });
  });
});

describe('Research', () => {
  it('shows the venue and the arXiv link once filled in, and credits co-authors', () => {
    const filled = publications.map((paper) => ({
      ...paper,
      venue: 'Sample Venue 2027',
      links: [{ label: 'Read on arXiv', href: 'https://arxiv.org/abs/2701.00001' }],
      credit: 'team' as const,
      howItWorks: undefined,
    }));
    render(<Research papers={filled} intro={site.research} />);
    expect(
      screen.getByText('Under review, 2026 · Sample Venue 2027 · Co-authored'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read on arXiv' })).toHaveAttribute(
      'href',
      'https://arxiv.org/abs/2701.00001',
    );
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });
});
