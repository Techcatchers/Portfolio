'use client';

import { levelFor, xpFor } from '@/lib/game';
import { useProgress } from './useProgress';

interface HudBarProps {
  name: string;
  cvUrl: string;
  firstQuestId: string;
}

const SECTIONS = [
  { href: '#research', label: 'Research' },
  { href: '#quests', label: 'Quests' },
  { href: '#skills', label: 'Skills' },
  { href: '#inventory', label: 'Inventory' },
  { href: '#writing', label: 'Writing' },
  { href: '#contact', label: 'Contact' },
] as const;

/** The sticky top bar: name, sections, the visitor's XP and the CV. One row at every width. */
export function HudBar({ name, cvUrl, firstQuestId }: HudBarProps) {
  const { questsRead } = useProgress(firstQuestId);
  const xp = xpFor(questsRead);
  const visitor = levelFor(xp);
  const initials = name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('');

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ground pt-[env(safe-area-inset-top)]">
      {/* Phones get the monogram, name and CV; the sections and XP join at 1024px. */}
      <div className="mx-auto flex max-w-310 items-center gap-x-4 px-[max(1rem,3vw)] py-2.5 lg:gap-x-6 lg:py-3">
        <a
          href="#top"
          className="flex min-w-0 flex-none items-center gap-2.5 text-ink no-underline"
        >
          <span
            aria-hidden="true"
            className="grid size-9 flex-none place-items-center bg-accent font-display text-[15px] font-bold text-on-accent cut-8"
          >
            {initials}
          </span>
          <span className="truncate font-display text-[17px] font-semibold tracking-wide">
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
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <div className="hidden w-38 lg:block">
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

          <a
            href={cvUrl}
            className="press frame-8 inline-flex min-h-11 flex-none items-center px-4 text-sm font-semibold text-ink no-underline hover:[--fill:var(--color-hover)]"
          >
            Get CV
          </a>
        </div>
      </div>
    </header>
  );
}
