'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Link } from '@/content';
import { SmartLink } from '@/components/SmartLink';
import { EXPLORER_AT, nextLockedSkin, SKINS } from '@/lib/game';
import { GameLabel } from './GameLabel';
import { useProgress } from './useProgress';

export interface QuestView {
  id: string;
  role: string;
  org: string;
  period: string;
  years: string;
  tab: string;
  tabOrg: string;
  xp: number;
  active: boolean;
  summary: string;
  highlights: readonly string[];
  stack: readonly string[];
  links: readonly Link[];
}

/** Space the sticky top bar takes; the log scrolls back when its top goes under it. */
const HUD_HEIGHT = 72;

function reducedMotion(): boolean {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

/**
 * One quest at a time: a rail of tabs above a single card. Previous and Next swap the
 * card in place, so reading in order never means scrolling back to a list. With
 * JavaScript off, every quest shows as a plain list instead.
 */
export function QuestLog({ quests }: { quests: readonly QuestView[] }) {
  const [active, setActive] = useState(0);
  const { readIds, questsRead, markRead, skin, setSkin } = useProgress(quests[0]?.id);
  const railRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusTab = useRef(false);
  const mounted = useRef(false);

  const select = useCallback(
    (index: number, focus = false) => {
      const quest = quests[index];
      if (!quest) return;
      focusTab.current = focus;
      setActive(index);
      markRead(quest.id);
    },
    [quests, markRead],
  );

  useEffect(() => {
    // Leave the page where it is on first render (a reload can restore any scroll).
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const behavior: ScrollBehavior = reducedMotion() ? 'auto' : 'smooth';
    const rail = railRef.current;
    const tab = tabRefs.current[active];
    if (rail && tab) {
      const left = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
      rail.scrollTo({ left: Math.max(0, left), behavior });
      if (focusTab.current) tab.focus({ preventScroll: true });
    }
    focusTab.current = false;
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < HUD_HEIGHT) {
      top.scrollIntoView({ block: 'start', behavior });
    }
  }, [active]);

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = quests.length - 1;
    const targets: Partial<Record<string, number>> = {
      ArrowRight: Math.min(last, active + 1),
      ArrowDown: Math.min(last, active + 1),
      ArrowLeft: Math.max(0, active - 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target, true);
  };

  const nextSkin = nextLockedSkin(questsRead);

  return (
    <section
      id="quests"
      aria-labelledby="quests-title"
      className="mx-auto max-w-310 px-[max(1rem,3vw)] py-14"
    >
      <div
        ref={topRef}
        className="mb-4 flex scroll-mt-21 flex-wrap items-end justify-between gap-x-6 gap-y-3"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="quests-title" className="font-display text-[clamp(28px,4vw,34px)] font-bold">
            <GameLabel game="Quest log" plain="Experience" />
          </h2>
          <p className="game-only js-only font-mono text-[13px] text-muted tabular-nums">
            {questsRead} of {quests.length} quests read
          </p>
        </div>

        <div
          role="group"
          aria-label="Skins"
          className="game-only js-only flex flex-wrap items-center gap-1.5"
        >
          <span className="mr-1 text-[13px] text-muted">Skins</span>
          {SKINS.map((option) => {
            const locked = questsRead < option.need;
            const chosen = (skin ?? 'amber') === option.id;
            const label = locked
              ? `${option.name} skin, unlocks after ${String(option.need)} quests`
              : `Use the ${option.name} skin`;
            return (
              <button
                key={option.id}
                type="button"
                disabled={locked}
                aria-pressed={chosen}
                aria-label={label}
                title={label}
                onClick={() => {
                  setSkin(option.id);
                }}
                className={`press grid size-11 cursor-pointer place-items-center bg-panel cut-8 disabled:cursor-default ${
                  chosen ? 'shadow-[inset_0_0_0_2px_var(--color-ink)]' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-4.5 rounded-full ${locked ? 'opacity-35' : ''}`}
                  style={{ background: option.color }}
                />
              </button>
            );
          })}
          <span className="ml-1 text-[13px] text-muted">
            {nextSkin
              ? `${nextSkin.name} at ${String(nextSkin.need)} quests`
              : 'All skins unlocked'}
          </span>
        </div>
      </div>

      {questsRead >= EXPLORER_AT && (
        <p
          role="status"
          className="game-only toast-in mb-3 inline-flex items-center gap-2.5 bg-legend px-4 py-2.5 text-sm cut-8"
        >
          <TrophyIcon />
          <span>
            Achievement unlocked: <strong>Explorer</strong> · +50 XP and the Mint skin
          </span>
        </p>
      )}

      <div
        ref={railRef}
        role="tablist"
        aria-label="Roles, newest first"
        className="quest-rail js-only relative"
      >
        {quests.map((quest, index) => {
          const selected = index === active;
          return (
            <button
              key={quest.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`quest-tab-${quest.id}`}
              aria-selected={selected}
              aria-controls={`quest-panel-${quest.id}`}
              tabIndex={selected ? 0 : -1}
              onKeyDown={onTabKey}
              onClick={() => {
                select(index);
              }}
              className={`quest-tab flex min-h-21 cursor-pointer flex-col gap-1 px-3.5 py-3 text-left transition-colors cut-8 hover:bg-hover ${
                selected ? 'bg-raised' : 'bg-sunk'
              }`}
            >
              <span
                className={`flex items-center justify-between gap-2 font-mono text-xs ${
                  quest.active ? 'text-accent' : 'text-muted'
                }`}
              >
                <span>{quest.years}</span>
                {readIds.has(quest.id) && !selected && (
                  <span className="game-only">
                    <CheckIcon className="stroke-muted" size={14} />
                    <span className="sr-only">, read</span>
                  </span>
                )}
              </span>
              <span
                className={`text-[15px] leading-tight font-semibold ${selected ? 'text-accent' : 'text-ink'}`}
              >
                {quest.tab}
              </span>
              <span className="text-xs text-muted">{quest.tabOrg}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 [.js_&]:mt-2 [.js_&]:gap-0">
        {quests.map((quest, index) => (
          <QuestCard
            key={quest.id}
            quest={quest}
            index={index}
            total={quests.length}
            active={index === active}
            previous={quests[index - 1]}
            next={quests[index + 1]}
            onSelect={select}
          />
        ))}
      </div>
    </section>
  );
}

interface QuestCardProps {
  quest: QuestView;
  index: number;
  total: number;
  active: boolean;
  previous: QuestView | undefined;
  next: QuestView | undefined;
  onSelect: (index: number) => void;
}

function QuestCard({ quest, index, total, active, previous, next, onSelect }: QuestCardProps) {
  const status = quest.active ? 'Active quest' : 'Complete';
  return (
    <div
      id={`quest-panel-${quest.id}`}
      role="tabpanel"
      aria-labelledby={`quest-tab-${quest.id}`}
      data-active={active ? '' : undefined}
      className="quest-panel flex flex-col gap-5 bg-panel p-[clamp(20px,3vw,32px)] cut-16"
    >
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1.5 font-mono text-[13px]">
        <span className="text-accent">
          <GameLabel
            game={`Quest ${String(index + 1)} of ${String(total)} · ${status}`}
            plain={quest.period}
          />
        </span>
        <span className="game-only text-muted">Reward +{quest.xp} XP</span>
      </div>

      <div className="flex flex-wrap gap-x-12 gap-y-6">
        <div className="flex min-w-0 flex-[1.7_1_22rem] flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-[clamp(24px,3vw,30px)] leading-tight font-bold text-balance">
              {quest.role}
            </h3>
            <p className="text-muted">
              {quest.org} · <span className="game-only">{quest.period}</span>
              <span className="plain-only">{quest.years}</span>
            </p>
          </div>
          <p className="max-w-[62ch] text-[17px] text-body">{quest.summary}</p>
          <div className="flex flex-col gap-2.5">
            <h4 className="text-[13px] font-normal text-muted">
              <GameLabel game="Objectives cleared" plain="Results" />
            </h4>
            <ul className="flex max-w-[66ch] flex-col gap-2.5">
              {quest.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-3">
                  <CheckIcon className="mt-1 flex-none stroke-accent" size={18} />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-4.5">
          {quest.stack.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <h4 className="text-[13px] font-normal text-muted">
                <GameLabel game="Gear" plain="Tools" />
              </h4>
              <ul aria-label="Tools" className="flex flex-wrap gap-2">
                {quest.stack.map((tool) => (
                  <li key={tool} className="bg-raised px-2.5 py-1 text-[13px] text-body cut-8">
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {quest.links.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <h4 className="text-[13px] font-normal text-muted">Links</h4>
              <ul className="flex flex-col font-mono text-[13px]">
                {quest.links.map((link) => (
                  <li key={link.href}>
                    <SmartLink
                      href={link.href}
                      className="inline-flex min-h-8 items-center [overflow-wrap:anywhere]"
                    >
                      {link.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Move between quests"
        className="js-only flex gap-3 border-t border-line pt-4"
      >
        <button
          type="button"
          disabled={!previous}
          onClick={() => {
            onSelect(index - 1);
          }}
          className="press flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col items-start justify-center gap-0.5 bg-raised px-4 py-2 text-left text-ink cut-8 disabled:cursor-default disabled:text-faint"
        >
          <span className="text-xs text-muted">Previous</span>
          <span className="text-[15px] leading-tight font-semibold">
            {previous ? `${previous.tab} at ${previous.tabOrg}` : 'This is the newest'}
          </span>
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={() => {
            onSelect(index + 1);
          }}
          className="press flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col items-end justify-center gap-0.5 bg-accent px-4 py-2 text-right text-on-accent cut-8 disabled:cursor-default disabled:bg-raised disabled:text-faint"
        >
          <span className="text-xs opacity-85">Next</span>
          <span className="text-[15px] leading-tight font-semibold">
            {next ? `${next.tab} at ${next.tabOrg}` : 'This is the first one'}
          </span>
        </button>
      </div>
    </div>
  );
}

function CheckIcon({ className, size }: { className: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`inline-block ${className}`}
    >
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="stroke-accent"
    >
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  );
}
