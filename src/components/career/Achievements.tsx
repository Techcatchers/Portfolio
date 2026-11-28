import type { Achievement } from '@/content';

const RARITY = {
  legendary: {
    label: 'Legendary',
    tag: 'bg-accent text-on-accent',
    card: 'bg-legend sm:col-span-2',
  },
  epic: {
    label: 'Epic',
    tag: 'frame-8 [--fill:var(--color-panel)] [--frame-width:1px] text-accent',
    card: 'bg-panel',
  },
  rare: {
    label: 'Rare',
    tag: 'frame-8 [--fill:var(--color-panel)] [--frame:var(--color-faint)] [--frame-width:1px] text-soft',
    card: 'bg-panel',
  },
} as const;

/** Career highlights as a bento of achievements. Rarity marks impact, by form as well as colour. */
export function Achievements({ items }: { items: readonly Achievement[] }) {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-title"
      className="mx-auto max-w-310 px-[max(1rem,3vw)] py-10"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 id="achievements-title" className="font-display text-[clamp(28px,4vw,34px)] font-bold">
          Achievements
        </h2>
        <p className="font-mono text-sm text-muted">
          {items.length} of {items.length} unlocked
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const rarity = RARITY[item.rarity];
          const legendary = item.rarity === 'legendary';
          return (
            <li
              key={item.id}
              className={`flex min-w-0 flex-col gap-3 cut-16 ${legendary ? 'p-7' : 'p-6'} ${rarity.card}`}
            >
              <span
                className={`self-start px-2.5 py-0.5 text-xs font-semibold tracking-wider uppercase cut-8 ${rarity.tag}`}
              >
                {rarity.label}
              </span>
              <p
                className={`font-display leading-none font-bold ${legendary ? 'text-[clamp(34px,4.5vw,46px)]' : 'text-[30px]'}`}
              >
                {item.value}
              </p>
              <p className={legendary ? 'max-w-[46ch] text-body' : 'text-[15px] text-soft'}>
                {item.text}
              </p>
              <p className="mt-auto text-[13px] text-muted">{item.where}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
