import type { Profile } from '@/content';

/** Every skill, grouped by branch, as the old site's skills section listed them. */
export function SkillTree({ skills }: { skills: Profile['skills'] }) {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="mx-auto max-w-310 px-[max(1rem,3vw)] py-10"
    >
      <h2 id="skills-title" className="mb-6 font-display text-[clamp(28px,4vw,34px)] font-bold">
        Skill tree
      </h2>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((branch) => (
          <div
            key={branch.group}
            className="flex min-w-0 flex-col gap-3 bg-panel p-4 cut-16 sm:p-5"
          >
            <dt className="font-display text-lg font-semibold">{branch.group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {branch.items.map((item) => (
                  <li key={item} className="bg-raised px-2.5 py-1 text-[13px] text-body cut-8">
                    {item}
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
