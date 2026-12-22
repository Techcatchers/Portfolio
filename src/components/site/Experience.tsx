import { SmartLink } from '@/components/SmartLink';
import type { Role } from '@/content';
import { formatRange } from '@/lib/dates';
import { DeckButtons } from './DeckButtons';

/** A role card's id, so an achievement can link to the role it came from. */
export const roleAnchor = (id: string) => `role-${id}`;

/**
 * Every role as a card in one row that swipes sideways, newest first. Part of the next
 * card always shows, so it reads as something to swipe. The arrow buttons move it a card
 * at a time, from a keyboard too. Without JavaScript there are no buttons, so the row
 * lays out as a grid instead (see `.deck` in globals.css).
 */
export function Experience({ roles, intro }: { roles: readonly Role[]; intro: string }) {
  return (
    <section id="work" aria-labelledby="work-title" className="flex flex-col gap-5 py-12">
      <div className="wrap flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 id="work-title" className="section-title">
            Experience
          </h2>
          <p className="text-[15px] text-mist">{intro.replace('{count}', String(roles.length))}</p>
        </div>
        <DeckButtons deckId="roles" prevLabel="Previous role" nextLabel="Next role" />
      </div>
      <ol id="roles" className="deck" aria-label="Roles, newest first">
        {roles.map((role) => (
          <li key={role.id}>
            <article
              id={roleAnchor(role.id)}
              className={`on-card card-face flex flex-col gap-2.5 rounded-[18px] border-[3px] p-5 shadow-[0_14px_28px_rgb(3_20_14/0.45)] ${role.end === null ? 'border-lime' : 'border-transparent'}`}
            >
              <p className="flex justify-between gap-2 text-[13px] font-semibold text-ink-muted">
                <span>{formatRange(role.start, role.end)}</span>
                <span className="text-right">{role.org}</span>
              </p>
              <h3 className="text-[1.5rem] leading-[1.05] sm:text-[1.625rem]">{role.role}</h3>
              {role.card.stat && (
                <p className="flex items-baseline gap-2.5 border-y border-rule py-2.5">
                  <span className="font-display text-[1.75rem] leading-none font-extrabold sm:text-[1.875rem]">
                    {role.card.stat}
                  </span>
                  <span className="text-[13px] leading-[1.3] text-ink-soft">
                    {role.card.statLabel}
                  </span>
                </p>
              )}
              <ul className="flex list-disc flex-col gap-1.5 pl-4.5 text-sm leading-[1.45] text-ink-soft lg:text-[15px]">
                {role.card.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {role.links.length > 0 && (
                <p className="mt-auto flex flex-wrap gap-x-4 text-sm">
                  {role.links.map((link) => (
                    <SmartLink key={link.href} href={link.href} className="card-link">
                      {link.label}
                    </SmartLink>
                  ))}
                </p>
              )}
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
