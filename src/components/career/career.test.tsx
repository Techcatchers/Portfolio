import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { experience, profile } from '@/content';
import { progressStore, STORAGE_KEY } from '@/lib/game-store';
import { CareerLevelBadge, CareerMeter, CareerYears } from './CareerClock';
import { HudBar } from './HudBar';
import { QuestLog } from './QuestLog';
import type { QuestView } from './QuestLog';

const quests: QuestView[] = experience.map((role) => ({
  id: role.id,
  role: role.role,
  org: role.org,
  period: role.start,
  years: role.start.slice(0, 4),
  tab: role.quest.tab,
  tabOrg: role.quest.tabOrg,
  xp: role.quest.xp,
  active: role.end === null,
  summary: role.summary,
  highlights: role.highlights,
  stack: role.stack,
  links: role.links,
}));

function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  act(() => {
    progressStore.update(() => ({ plain: false, read: [], skin: null }));
  });
}

const activePanel = () => {
  const panel = document.querySelector('.quest-panel[data-active]');
  if (!(panel instanceof HTMLElement)) throw new Error('No active quest');
  return within(panel);
};

describe('QuestLog', () => {
  beforeEach(resetProgress);

  it('opens on the newest quest, with every quest in the HTML', () => {
    render(<QuestLog quests={quests} />);
    expect(screen.getAllByRole('tab')).toHaveLength(quests.length);
    expect(screen.getAllByRole('tabpanel', { hidden: true })).toHaveLength(quests.length);
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('AuxoAI');
    expect(activePanel().getByRole('heading', { level: 3 })).toHaveTextContent(
      'Senior Backend AI Engineer',
    );
  });

  it('swaps the card in place with Next and Previous', () => {
    render(<QuestLog quests={quests} />);
    fireEvent.click(activePanel().getByRole('button', { name: /^Next/ }));
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Mave Health');
    expect(activePanel().getByRole('heading', { level: 3 })).toHaveTextContent(
      'Senior Backend Engineer',
    );
    fireEvent.click(activePanel().getByRole('button', { name: /^Previous/ }));
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('AuxoAI');
  });

  it('disables Previous on the newest quest and Next on the oldest', () => {
    render(<QuestLog quests={quests} />);
    expect(activePanel().getByRole('button', { name: /^Previous/ })).toBeDisabled();
    fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key: 'End' });
    expect(activePanel().getByRole('button', { name: /^Next/ })).toBeDisabled();
  });

  it('moves with the arrow keys, Home and End, and keeps one tab in the tab order', () => {
    render(<QuestLog quests={quests} />);
    const press = (key: string) => {
      fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key });
    };
    const selected = () => screen.getByRole('tab', { selected: true });
    press('ArrowRight');
    expect(selected()).toHaveTextContent('Mave Health');
    expect(selected()).toHaveFocus();
    press('End');
    expect(selected()).toHaveTextContent('Chingu');
    press('ArrowRight');
    expect(selected()).toHaveTextContent('Chingu');
    press('Home');
    expect(selected()).toHaveTextContent('AuxoAI');
    press('ArrowLeft');
    press('a');
    expect(selected()).toHaveTextContent('AuxoAI');
    expect(screen.getAllByRole('tab').filter((tab) => tab.tabIndex === 0)).toHaveLength(1);
  });

  it('scrolls back to the top of the log only when it has gone under the top bar', () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<QuestLog quests={quests} />);
    const top = screen.getByRole('heading', { level: 2 }).closest('div')?.parentElement;
    const rect = vi.spyOn(top as HTMLElement, 'getBoundingClientRect');

    rect.mockReturnValue({ top: 240 } as DOMRect);
    fireEvent.click(screen.getAllByRole('tab')[2] as HTMLElement);
    expect(scrollIntoView).not.toHaveBeenCalled();

    rect.mockReturnValue({ top: -400 } as DOMRect);
    fireEvent.click(activePanel().getByRole('button', { name: /^Next/ }));
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' });
  });

  it('counts quests read, unlocks skins and the Explorer achievement', () => {
    render(<QuestLog quests={quests} />);
    expect(screen.getByText('1 of 7 quests read')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mint skin, unlocks after 3/ })).toBeDisabled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    const tabs = screen.getAllByRole('tab');
    fireEvent.click(tabs[1] as HTMLElement);
    fireEvent.click(tabs[2] as HTMLElement);

    expect(screen.getByText('3 of 7 quests read')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Explorer');
    const mint = screen.getByRole('button', { name: 'Use the Mint skin' });
    fireEvent.click(mint);
    expect(mint).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.style.getPropertyValue('--skin')).toBe('#5ee0c1');
  });
});

describe('HudBar', () => {
  beforeEach(resetProgress);

  it('shows the visitor XP and switches to Plain view, remembering it', () => {
    render(<HudBar name={profile.name} cvUrl={profile.cvUrl} firstQuestId="auxoai" />);
    expect(screen.getByText('You · Lv 1 · 70 XP')).toBeInTheDocument();
    const plain = screen.getByRole('switch', { name: 'Plain view' });
    expect(plain).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(plain);
    expect(plain).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.dataset.mode).toBe('plain');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({ plain: true });
    expect(screen.getByRole('link', { name: 'Get CV' })).toHaveAttribute('href', profile.cvUrl);
  });
});

describe('career clock', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('uses today, not the build date, so the level climbs by itself', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(Date.UTC(2028, 0, 10)));
    render(
      <>
        <CareerYears text="{years}+ years" start="2019-07" buildMonth="2026-11" />
        <CareerLevelBadge start="2019-07" buildMonth="2026-11" />
        <CareerMeter start="2019-07" buildMonth="2026-11" />
      </>,
    );
    expect(screen.getByText('8+ years')).toBeInTheDocument();
    expect(screen.getByText('LV 8')).toBeInTheDocument();
    expect(screen.getByText('8 yrs 6 mo · Lv 9 in 6 mo')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Career level 8' })).toHaveAttribute(
      'aria-valuenow',
      '6',
    );
  });
});
