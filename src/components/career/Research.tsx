import type { Publication } from '@/content';
import { SmartLink } from '@/components/SmartLink';
import { isPlaceholder } from '@/lib/placeholders';

/**
 * The paper, straight after the hero: the owner's headline work, so a reader meets it
 * before anything else. The venue stays hidden until its placeholder is filled.
 */
export function Research({ papers }: { papers: readonly Publication[] }) {
  return (
    <section
      id="research"
      aria-labelledby="research-title"
      className="mx-auto max-w-310 px-[max(1rem,3vw)] pb-4"
    >
      <h2
        id="research-title"
        className="mb-3 font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase"
      >
        Research
      </h2>
      <ul className="grid gap-3">
        {papers.map((paper) => (
          <li key={paper.id}>
            <article className="grid gap-x-10 gap-y-5 border-t-2 border-accent bg-legend p-[clamp(20px,3.2vw,36px)] cut-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end">
              <div className="flex min-w-0 flex-col gap-3">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="bg-accent px-2.5 py-0.5 text-xs font-semibold tracking-wider text-on-accent uppercase cut-8">
                    Paper
                  </span>
                  <span className="text-sm text-soft">
                    {paper.status}
                    {paper.venue && !isPlaceholder(paper.venue) && ` · ${paper.venue}`}
                    {paper.credit === 'solo' ? ' · Solo author' : ' · Co-authored'}
                  </span>
                </p>
                <h3 className="font-display text-[clamp(24px,3.4vw,36px)] leading-[1.12] font-bold text-balance text-ink">
                  {paper.title}
                </h3>
                {paper.subtitle && (
                  <p className="font-display text-[clamp(18px,2.2vw,22px)] leading-snug font-semibold text-accent">
                    {paper.subtitle}
                  </p>
                )}
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                <p className="max-w-[56ch] text-body">{paper.summary}</p>
                {paper.facts && (
                  <dl className="grid grid-cols-3 gap-3">
                    {paper.facts.map((fact) => (
                      <div key={fact.label} className="flex flex-col-reverse justify-end gap-0.5">
                        <dt className="text-[13px] leading-snug text-muted">{fact.label}</dt>
                        <dd className="font-display text-[clamp(22px,3vw,28px)] font-bold text-ink tabular-nums">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {paper.links.length > 0 && (
                  <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {paper.links.map((link) => (
                      <li key={link.href}>
                        <SmartLink
                          href={link.href}
                          className="inline-flex min-h-11 items-center font-semibold text-ink underline decoration-accent underline-offset-4"
                        >
                          {link.label}
                        </SmartLink>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
