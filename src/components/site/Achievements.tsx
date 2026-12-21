import type { Achievement } from '@/content';

const TIER: Record<Achievement['rarity'], string> = {
  legendary: 'border-t-lime',
  epic: 'border-t-epic',
  rare: 'border-t-rare',
};

/**
 * Results with numbers, the biggest first. No awards list: a contest result is a
 * badge on its project card (the owner's call, 2026-12-21).
 */
export function Achievements({ items }: { items: readonly Achievement[] }) {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-title"
      className="wrap flex flex-col gap-5 pt-12 pb-6 lg:pt-16"
    >
      <h2
        id="achievements-title"
        className="text-[clamp(1.875rem,4.5vw,2.25rem)] tracking-[-0.03em]"
      >
        Achievements
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(150px,100%),1fr))] gap-3 md:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.id}
            className={`deal on-card flex flex-col gap-1.5 rounded-[14px] border-t-[6px] bg-card p-4 text-ink ${TIER[item.rarity]}`}
          >
            <span className="font-display text-2xl leading-[1.1] font-extrabold tracking-[-0.02em]">
              {item.value}
            </span>
            <span className="text-sm leading-[1.4] text-ink-soft">{item.text}</span>
            <span className="mt-auto pt-1 font-mono text-xs text-ink-muted">{item.where}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
