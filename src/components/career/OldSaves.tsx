import type { ArchiveItem } from '@/content';
import { SmartLink } from '@/components/SmartLink';

interface OldSavesProps {
  items: readonly ArchiveItem[];
  trophies: readonly string[];
}

/**
 * Where it started: projects from 2017 to 2019, last on the page and kept short,
 * one line each, so the arc from then to now is visible without crowding the story.
 */
export function OldSaves({ items, trophies }: OldSavesProps) {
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
          Old saves
        </h2>
        <p className="text-muted">
          Where it started: things I built from {first} to {last}.
        </p>
      </div>

      {trophies.length > 0 && (
        <ul aria-label="Trophies" className="mb-4 flex flex-wrap gap-2">
          {trophies.map((trophy) => (
            <li
              key={trophy}
              className="inline-flex items-center gap-2 bg-legend px-3 py-1.5 text-[13px] text-body cut-8"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="flex-none stroke-accent"
              >
                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" />
                <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
              </svg>
              {trophy}
            </li>
          ))}
        </ul>
      )}

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((item) => (
          <li key={item.id} className="flex min-w-0 flex-col gap-1.5 bg-sunk p-4 cut-8">
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{item.name}</span>
              <span className="old-save-year font-mono text-xs text-muted">
                {item.when ?? item.year}
              </span>
            </p>
            <p className="text-sm text-soft">{item.summary}</p>
            <p className="text-xs text-muted">{item.stack.join(', ')}</p>
            {item.links.length > 0 ? (
              <ul className="mt-auto flex flex-wrap gap-x-4 font-mono text-[13px]">
                {item.links.map((link) => (
                  <li key={link.href}>
                    <SmartLink href={link.href} className="inline-flex min-h-8 items-center">
                      {link.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-auto pt-1 text-xs text-muted">No longer online</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
