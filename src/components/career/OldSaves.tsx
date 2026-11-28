import type { ArchiveItem } from '@/content';
import { SmartLink } from '@/components/SmartLink';
import { GameLabel } from './GameLabel';

/**
 * Where it started: projects from 2017 to 2019, last on the page and kept short,
 * one line each, so the arc from then to now is visible without crowding the story.
 */
export function OldSaves({ items }: { items: readonly ArchiveItem[] }) {
  const sorted = [...items].sort((a, b) => b.year - a.year);
  const first = sorted.at(-1)?.year;
  const last = sorted[0]?.year;
  return (
    <section
      id="old-saves"
      aria-labelledby="old-saves-title"
      className="mx-auto max-w-310 px-[max(1rem,3vw)] pb-16"
    >
      <div className="mb-5 flex flex-col gap-1">
        <h2 id="old-saves-title" className="font-display text-[clamp(24px,3.5vw,28px)] font-bold">
          <GameLabel game="Old saves" plain="Earlier work" />
        </h2>
        <p className="text-muted">
          Where it started: things I built from {first} to {last}.
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((item) => (
          <li key={item.id} className="flex min-w-0 flex-col gap-1.5 bg-sunk p-4 cut-8">
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{item.name}</span>
              <span className="font-mono text-xs text-muted">{item.year}</span>
            </p>
            <p className="text-sm text-soft">{item.summary}</p>
            <p className="text-xs text-muted">{item.stack.join(', ')}</p>
            <ul className="mt-auto flex flex-wrap gap-x-4 font-mono text-[13px]">
              {item.links.map((link) => (
                <li key={link.href}>
                  <SmartLink href={link.href} className="inline-flex min-h-8 items-center">
                    {link.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
