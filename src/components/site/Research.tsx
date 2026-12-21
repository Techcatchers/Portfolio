import { SmartLink } from '@/components/SmartLink';
import type { Publication } from '@/content';
import { isPlaceholder } from '@/lib/placeholders';
import { ReplayStory } from './ReplayStory';

/**
 * The paper, straight after the hero: my headline work, so a reader meets it first.
 * The venue shows once it's in the content, and the arXiv link once its placeholder is filled. Under the card, a scroll story
 * shows how the engine works.
 */
export function Research({ papers, intro }: { papers: readonly Publication[]; intro: string }) {
  const story = papers.find((paper) => paper.howItWorks)?.howItWorks;
  return (
    <section id="research" aria-labelledby="research-title" className="bg-felt-deep">
      <div className="wrap grid items-start gap-6 py-12 lg:py-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] xl:gap-10">
        <div className="flex flex-col gap-2.5">
          <h2
            id="research-title"
            className="text-[clamp(2rem,5vw,2.5rem)] leading-[1.05] tracking-[-0.03em]"
          >
            Research
          </h2>
          <p className="text-mist">{intro}</p>
        </div>
        <ul className="grid gap-4">
          {papers.map((paper) => (
            <li key={paper.id} className="deal">
              <article className="on-card grid gap-7 rounded-[22px] border-4 border-lime bg-card p-5 text-ink shadow-[0_24px_48px_rgb(4_24_17/0.4)] sm:p-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div className="flex min-w-0 flex-col gap-2.5">
                  <p className="font-mono text-[13px] text-ink-muted">
                    {paper.status}
                    {!isPlaceholder(paper.venue ?? '') && paper.venue && ` · ${paper.venue}`}
                    {paper.credit === 'solo' ? ' · Solo author' : ' · Co-authored'}
                  </p>
                  <h3 className="text-[clamp(1.5rem,3.4vw,1.875rem)] leading-[1.12] tracking-[-0.02em]">
                    {paper.title}
                  </h3>
                  {paper.subtitle && <p className="font-semibold text-link">{paper.subtitle}</p>}
                  <p className="text-[15px] text-ink-soft">{paper.summary}</p>
                  {/* A link shows once its placeholder is filled. */}
                  {paper.links.some((link) => !isPlaceholder(link.href)) && (
                    <div className="mt-1.5 flex flex-wrap gap-3">
                      {paper.links
                        .filter((link) => !isPlaceholder(link.href))
                        .map((link) => (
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
                </div>
                {paper.facts && (
                  <dl className="flex min-w-0 flex-col gap-2.5">
                    {paper.facts.map((fact) => (
                      <div
                        key={fact.label}
                        className="flex items-baseline justify-between gap-3 rounded-xl bg-card-soft px-3.5 py-3"
                      >
                        <dt className="text-sm text-ink-soft first-letter:uppercase">
                          {fact.label}
                        </dt>
                        <dd className="font-display text-[1.875rem] leading-none font-extrabold tabular-nums">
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
