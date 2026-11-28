'use client';

import { levelFor, xpFor } from '@/lib/game';
import { GameLabel } from './GameLabel';
import { useProgress } from './useProgress';

interface HudBarProps {
  name: string;
  cvUrl: string;
  firstQuestId: string;
}

const SECTIONS = [
  { href: '#quests', game: 'Quests', plain: 'Experience' },
  { href: '#achievements', game: 'Achievements', plain: 'Highlights' },
  { href: '#inventory', game: 'Inventory', plain: 'Projects' },
  { href: '#contact', game: 'Contact', plain: 'Contact' },
] as const;

/** The sticky top bar: name, sections, the visitor's XP, Plain view and the CV. */
export function HudBar({ name, cvUrl, firstQuestId }: HudBarProps) {
  const { plain, questsRead, togglePlain } = useProgress(firstQuestId);
  const xp = xpFor(questsRead);
  const visitor = levelFor(xp);
  const initials = name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('');

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ground/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      {/* One row at every width: phones get the monogram, a labelled Plain view switch and the
          CV; the name joins at 640px, the sections and XP at 1024px. */}
      <div className="mx-auto flex max-w-310 items-center gap-x-4 px-[max(1rem,3vw)] py-2.5 lg:gap-x-5 lg:py-3">
        <a href="#top" className="flex flex-none items-center gap-2.5 text-ink no-underline">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center bg-accent font-display text-[15px] font-bold text-on-accent cut-8"
          >
            {initials}
          </span>
          <span className="sr-only font-display text-[17px] font-semibold tracking-wide sm:not-sr-only">
            {name}
          </span>
        </a>

        <nav aria-label="Sections" className="hidden flex-auto lg:block">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {SECTIONS.map((section) => (
              <li key={section.href}>
                <a
                  href={section.href}
                  className="inline-flex min-h-11 items-center text-soft no-underline hover:text-ink"
                >
                  <GameLabel game={section.game} plain={section.plain} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <div className="game-only hidden w-38 lg:block">
            <p className="font-mono text-xs text-soft tabular-nums">
              You · Lv {visitor.level} · {xp} XP
            </p>
            <div
              className="mt-1.5 h-1.5 bg-line"
              role="progressbar"
              aria-label="Your visitor level"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={visitor.percent}
            >
              <div
                className="h-1.5 bg-accent transition-[width] duration-500"
                style={{ width: `${String(visitor.percent)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={plain}
            onClick={togglePlain}
            className="js-only flex min-h-11 cursor-pointer items-center gap-2.5 bg-transparent text-sm text-soft"
          >
            <span
              aria-hidden="true"
              className={`relative block h-5 w-9 rounded-full transition-colors ${plain ? 'bg-accent' : 'bg-track'}`}
            >
              <span
                className={`absolute top-[3px] size-3.5 rounded-full bg-ink transition-[left] ${plain ? 'left-[19px]' : 'left-[3px]'}`}
              />
            </span>
            Plain view
          </button>

          <a
            href={cvUrl}
            className="press inline-flex min-h-11 items-center bg-raised px-4 text-sm font-semibold text-ink no-underline cut-8"
          >
            Get CV
          </a>
        </div>
      </div>
    </header>
  );
}
