import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Research } from '@/components/career/Research';
import legacyBlogsJson from '../../legacy/data/blogs.json';
import { achievements, archive, experience, profile, publications, writing } from '@/content';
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

describe('Career Mode home page', () => {
  beforeEach(() => {
    render(<HomePage />);
  });

  it('runs top to bottom in the approved order, ending with old saves', () => {
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      'Research',
      'Achievements',
      'Quest log',
      'Skill tree',
      'Inventory',
      'Writing',
      'Old saves',
      'Party up',
    ]);
  });

  it('leads with the headline, the live years and the CV', () => {
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'I build AI agents and the backends they run on.',
    );
    expect(screen.getByText(/\d+\+ years shipping Python and TypeScript/)).toBeInTheDocument();
    expect(screen.queryByText(/\{years\}/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read the paper' })).toHaveAttribute(
      'href',
      '#research',
    );
    for (const link of screen.getAllByRole('link', { name: 'Get CV' })) {
      expect(link).toHaveAttribute('href', 'https://bit.ly/rishabh-cv-may19');
    }
  });

  it('shows every achievement, two of them legendary', () => {
    const items = region('Achievements').getAllByRole('listitem');
    expect(items).toHaveLength(achievements.length);
    expect(screen.getAllByText('Legendary')).toHaveLength(2);
  });

  it('features Vaultie Trades with its player, its story and the official Play badge', () => {
    const inventory = region('Inventory');
    expect(
      inventory.getByRole('link', {
        name: 'Play the trailer: Vaultie Trades: Card Tycoon trailer',
      }),
    ).toBeInTheDocument();
    const steps = within(
      inventory.getByRole('list', { name: 'Vaultie Trades: Card Tycoon timeline' }),
    ).getAllByRole('listitem');
    expect(steps.map((step) => step.firstChild?.textContent)).toEqual([
      '2010',
      '2012',
      '2016',
      '2022',
      'Oct 2026',
      'Nov 2026',
    ]);
    const badge = inventory.getByRole('img', { name: 'Get it on Google Play' });
    expect(badge).toHaveAttribute('width', '189');
    expect(badge.closest('a')).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.b2business.game',
    );
  });

  it('links the Dietpixels SDKs, and never renders a placeholder as a link', () => {
    const inventory = region('Inventory');
    expect(inventory.getByRole('link', { name: '@mobimedia/core' })).toBeInTheDocument();
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href') ?? '');
    expect(hrefs.filter((href) => /\[[A-Z0-9_]+\]/.test(href))).toEqual([]);
  });

  it('leads with the paper, straight after the hero, with its venue hidden until known', () => {
    const research = region('Research');
    expect(research.getByRole('heading', { level: 3 })).toHaveTextContent(
      'A Deterministic Replay Engine for LLM-Generated Web Tests',
    );
    expect(research.getByText('Zero Regression at Automated-Test Speed')).toBeInTheDocument();
    expect(research.getByText('Under review, 2026 · Solo author')).toBeInTheDocument();
    expect(research.getByText('tokens saved so far')).toBeInTheDocument();
    expect(screen.queryByText(/venue/i)).not.toBeInTheDocument();
    expect(region('Inventory').queryByText(/Deterministic Replay/)).not.toBeInTheDocument();
    const sections = [...document.querySelectorAll('main > section')].map((node) => node.id);
    expect(sections.slice(0, 2)).toEqual(['top', 'research']);
  });

  it('lists the articles from the old site, each linked and dated, newest first', () => {
    const list = region('Writing');
    for (const old of legacyBlogs) {
      expect(list.getByRole('link', { name: new RegExp(old.match, 'i') })).toHaveAttribute(
        'href',
        old.link,
      );
    }
    expect(list.getAllByRole('article')).toHaveLength(writing.articles.length);
    expect(list.queryByRole('link', { name: /mean/i })).not.toBeInTheDocument();
    const dates = [...document.querySelectorAll('#writing time')].map((node) =>
      node.getAttribute('datetime'),
    );
    expect(dates).toEqual(writing.articles.map((article) => article.published));
    expect(list.getByText('Dec 2023')).toBeInTheDocument();
  });

  it('shows every skill branch, including the domains from the old About text', () => {
    const tree = region('Skill tree');
    for (const branch of profile.skills) {
      expect(tree.getByText(branch.group)).toBeInTheDocument();
    }
    expect(tree.getByText('Digital asset management')).toBeInTheDocument();
  });

  it('keeps the old trophies and the sites that are offline, without dead links', () => {
    const saves = region('Old saves');
    expect(
      within(saves.getByRole('list', { name: 'Trophies' })).getAllByRole('listitem'),
    ).toHaveLength(profile.trophies.length);
    const tales = saves.getByText('Tales For Life').closest('li');
    expect(within(tales as HTMLElement).queryByRole('link')).not.toBeInTheDocument();
    expect(within(tales as HTMLElement).getByText('No longer online')).toBeInTheDocument();
  });

  it('keeps the TCS Inframind 2018 Slack bot, with its code and write-up', () => {
    const bot = region('Old saves').getByText('Geeksters Slack bot').closest('li');
    const card = within(bot as HTMLElement);
    expect(card.getByText(/TCS Inframind 2018/)).toBeInTheDocument();
    expect(card.getByText('2018')).toBeInTheDocument();
    expect(card.getByRole('link', { name: 'Write-up' })).toHaveAttribute(
      'href',
      'https://hackernoon.com/a-guide-to-building-a-multi-featured-slackbot-with-python-73ea5394acc',
    );
  });

  it('ends with the old saves, newest first', () => {
    const items = region('Old saves').getAllByRole('listitem', { name: '' });
    expect(items.length).toBeGreaterThanOrEqual(archive.length);
    const years = [...document.querySelectorAll('#old-saves .old-save-year')].map(
      (node) => node.textContent,
    );
    expect(years).toEqual([...years].sort().reverse());
  });

  it('lists every role in the quest log', () => {
    expect(screen.getAllByRole('tab')).toHaveLength(experience.length);
  });

  it('gives the player card a photo, the stats and the equipped tools', () => {
    expect(screen.getByRole('img', { name: 'Rishabh Agrawal' })).toHaveAttribute(
      'src',
      '/Portfolio/images/rishabh.jpg',
    );
    expect(screen.getByText('LLM tokens saved by my replay engine')).toBeInTheDocument();
    const equipped = screen.getByText('Equipped').closest('div');
    expect(within(equipped as HTMLElement).getAllByRole('listitem')).toHaveLength(6);
  });

  it('publishes a schema.org Person for search engines and agents', () => {
    const json = document.querySelector('script[type="application/ld+json"]')?.textContent;
    expect(JSON.parse(json ?? '{}')).toMatchObject({ '@type': 'Person', name: 'Rishabh Agrawal' });
  });

  it('puts the email and profiles in the footer', () => {
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      'mailto:rishabhBuilds@gmail.com',
    );
    expect(footer.getByText('rishabhBuilds@gmail.com')).toBeInTheDocument();
    expect(footer.getByRole('link', { name: 'Get CV' })).toHaveAttribute(
      'href',
      'https://bit.ly/rishabh-cv-may19',
    );
    expect(footer.getByRole('link', { name: 'GitHub' })).toBeInTheDocument();
  });
});

describe('Research', () => {
  it('shows the venue once it is filled in', () => {
    const filled = publications.map((paper) => ({ ...paper, venue: 'Sample Venue 2027' }));
    render(<Research papers={filled} />);
    expect(
      screen.getByText('Under review, 2026 · Sample Venue 2027 · Solo author'),
    ).toBeInTheDocument();
  });
});
