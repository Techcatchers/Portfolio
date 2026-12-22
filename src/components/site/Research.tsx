import { SmartLink } from '@/components/SmartLink';
import type { Publication } from '@/content';
import { isPlaceholder } from '@/lib/placeholders';
import { CardIndex } from './CardIndex';
import { ReplayStory } from './ReplayStory';

/**
 * The paper, straight after the hero: my headline work, so a reader meets it first. It
 * is the big card, face up, its first number in the corners. The venue shows once it's
 * in the content. A link we don't have yet (the arXiv one) shows dashed and does nothing
 * until it's filled. Under the card, a scroll story shows how the engine works.
 */
export function Research({ papers, intro }: { papers: readonly Publication[]; intro: string }) {
  const story = papers.find((paper) => paper.howItWorks)?.howItWorks;
  return (
    <section id="research" aria-labelledby="research-title">
      <div className="wrap grid items-center gap-6 pt-6 pb-14 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14 lg:pt-12 lg:pb-24">
        <div className="flex flex-col gap-3">
          <h2 id="research-title" className="text-[clamp(2.375rem,6vw,4rem)] leading-[0.95]">
            Research
          </h2>
          <p className="text-mist">{intro}</p>
        </div>
        <ul className="grid gap-8">
          {papers.map((paper) => (
            <li key={paper.id} className="deal">
              <article className="paper-card pc card-face on-card">
                {paper.facts?.[0] && <CardIndex value={paper.facts[0].value} suit />}
                <p className="text-sm text-ink-muted">
                  {paper.status}
                  {!isPlaceholder(paper.venue ?? '') && paper.venue && ` · ${paper.venue}`}
                  {paper.credit === 'solo' ? ' · Solo author' : ' · Co-authored'}
                </p>
                <h3 className="text-[clamp(1.75rem,5vw,3.125rem)] leading-[0.98]">{paper.title}</h3>
                {paper.subtitle && <p className="font-semibold text-link">{paper.subtitle}</p>}
                <p className="max-w-[60ch] text-[15px] text-ink-soft sm:text-base">
                  {paper.summary}
                </p>
                {paper.links.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-3">
                    {paper.links.map((link) => (
                      <SmartLink
                        key={link.href}
                        href={link.href}
                        className="btn btn-ink max-sm:w-full"
                      >
                        {link.label}
                      </SmartLink>
                    ))}
                  </div>
                )}
                {paper.facts && (
                  <dl className="mt-2.5 grid grid-cols-3 border-t border-rule">
                    {paper.facts.map((fact) => (
                      <div
                        key={fact.label}
                        className="flex min-w-0 flex-col-reverse justify-end gap-0.5 border-l border-rule px-2.5 pt-4 first:border-l-0 first:pl-0 last:pr-0 sm:px-5"
                      >
                        <dt className="text-[13px] leading-snug text-ink-muted first-letter:uppercase sm:text-sm">
                          {fact.label}
                        </dt>
                        <dd className="font-display text-[clamp(1.75rem,6vw,3.25rem)] leading-none font-extrabold tabular-nums">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </article>
            </li>
          ))}
        </ul>
      </div>
      {story && <ReplayStory steps={story} />}
    </section>
  );
}
