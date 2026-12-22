import type { Achievement } from '@/content';
import { cornerIndex } from '@/lib/cards';
import { CardIndex } from './CardIndex';
import { roleAnchor } from './Experience';

/**
 * Results with numbers, dealt as a hand of playing cards, the biggest first: each card
 * carries its number in two corners and a frame for how rare it is (lime, then green,
 * then sage), and links to the role it came from. On phones the hand swipes sideways
 * (the links are how a keyboard moves through it); from 768px it lies on the table. No
 * awards list: a contest result is a badge on its project card (the owner's call,
 * 2026-12-21).
 */
export function Achievements({ items, intro }: { items: readonly Achievement[]; intro: string }) {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-title"
      className="lamp-pool flex flex-col gap-2 pb-12 lg:pb-20"
    >
      <div className="wrap flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <h2 id="achievements-title" className="section-title">
          Achievements
        </h2>
        <p className="text-mist">{intro}</p>
      </div>
      <ol className="deck hand" aria-label="Achievements, biggest first">
        {items.map((item) => (
          <li key={item.id} className="deal-hand">
            <article className="hand-card pc card-face on-card" data-rarity={item.rarity}>
              <CardIndex value={cornerIndex(item.value)} />
              <p className="font-display text-[26px] leading-[0.95] font-extrabold md:text-[31px]">
                {item.value}
              </p>
              <p className="text-[13px] leading-[1.42] text-ink-soft md:text-sm">{item.text}</p>
              {/* Where it happened, linked to that role's card in Experience. */}
              <p className="mt-auto -mb-3 text-xs">
                <a href={`#${roleAnchor(item.role)}`} className="card-link">
                  {item.where} <span className="sr-only">(see the role)</span>
                </a>
              </p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
