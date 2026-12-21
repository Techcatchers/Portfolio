import type { Profile } from '@/content';

/**
 * What I work with, one row per area: plain names, no ratings or bars. Two columns of
 * rows from 768px, one below. Every name is text, so a reader (or a search for "Kafka")
 * finds it.
 */
export function Skills({ skills, intro }: { skills: Profile['skills']; intro: string }) {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="wrap flex flex-col gap-5 py-12 lg:py-16"
    >
      <div className="flex flex-col gap-2">
        <h2 id="skills-title" className="text-[clamp(1.875rem,4.5vw,2.25rem)] tracking-[-0.03em]">
          Skills
        </h2>
        <p className="text-mist">{intro}</p>
      </div>
      <dl className="grid border-b border-line md:grid-cols-2 md:gap-x-10">
        {skills.map((area) => (
          <div
            key={area.group}
            className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 border-t border-line py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-4 sm:py-3.5"
          >
            <dt className="pt-0.5 font-mono text-xs leading-snug text-lime sm:text-[13px]">
              {area.group}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-x-2 gap-y-0.5 text-sm leading-snug sm:gap-y-1 sm:text-[15px]">
                {area.items.map((item, index) => (
                  <li key={item}>
                    {item}
                    {index < area.items.length - 1 && (
                      <span aria-hidden="true" className="ml-2 text-edge">
                        ·
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
