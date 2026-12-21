import type { Achievement, Profile } from '@/content';

const TIER: Record<Achievement['rarity'], string> = {
  legendary: 'border-t-lime',
  epic: 'border-t-epic',
  rare: 'border-t-rare',
};

/** Results with numbers, the biggest first, then awards. */
export function Achievements({
  items,
  awards,
}: {
  items: readonly Achievement[];
  awards: Profile['awards'];
}) {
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
      {awards.length > 0 && (
        <>
          <h3 className="mt-3 font-sans text-[15px] font-semibold text-mist">Awards</h3>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3">
            {awards.map((award) => (
              <li
                key={award.title}
                className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3.5 rounded-[14px] border-[1.5px] border-edge px-4 py-3.5"
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-full bg-lime font-display font-extrabold text-on-lime"
                >
                  {award.mark}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="font-semibold">{award.title}</span>
                  <span className="text-sm text-mist">{award.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
