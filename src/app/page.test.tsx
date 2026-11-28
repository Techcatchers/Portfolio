import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Inventory } from '@/components/career/Inventory';
import legacyBlogsJson from '../../legacy/data/blogs.json';
import { achievements, archive, experience, profile, projects, writing } from '@/content';
import HomePage from './page';

const region = (name: string | RegExp) => within(screen.getByRole('region', { name }));

/** The old site's article list, matched by a distinctive word from each title. */
const legacyBlogs = legacyBlogsJson.map((blog) => ({
  link: blog.link,
  match:
    ['7x', 'Slackbot', 'Chingu', 'Bitly', 'Mean', 'Keyboard'].find((word) =>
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

  it('keeps an unfilled venue off the page', () => {
    expect(screen.getByText('Paper, under review, 2026')).toBeInTheDocument();
    expect(screen.queryByText(/venue/i)).not.toBeInTheDocument();
  });

  it('lists every article from the old site, each linked, with what it covers', () => {
    const list = region('Writing');
    for (const old of legacyBlogs) {
      expect(list.getByRole('link', { name: new RegExp(old.match, 'i') })).toHaveAttribute(
        'href',
        old.link,
      );
    }
    expect(list.getAllByRole('article')).toHaveLength(writing.articles.length);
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
    expect(screen.getByText('engineers led per team')).toBeInTheDocument();
    const equipped = screen.getByText('Equipped').closest('div');
    expect(within(equipped as HTMLElement).getAllByRole('listitem')).toHaveLength(6);
  });

  it('publishes a schema.org Person for search engines and agents', () => {
    const json = document.querySelector('script[type="application/ld+json"]')?.textContent;
    expect(JSON.parse(json ?? '{}')).toMatchObject({ '@type': 'Person', name: 'Rishabh Agrawal' });
  });

  it('puts the email and profiles in the footer', () => {
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'rishabhBuilds@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:rishabhBuilds@gmail.com',
    );
    expect(footer.getByRole('link', { name: 'GitHub' })).toBeInTheDocument();
  });
});

describe('Inventory', () => {
  it('shows the venue once it is filled in', () => {
    const filled = projects.map((project) =>
      project.venue ? { ...project, venue: 'Sample Venue 2027' } : project,
    );
    render(<Inventory projects={filled} />);
    expect(screen.getByText('Paper, under review, 2026 · Sample Venue 2027')).toBeInTheDocument();
  });
});
