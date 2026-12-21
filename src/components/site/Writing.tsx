import { SmartLink } from '@/components/SmartLink';
import type { Writing as WritingContent } from '@/content';
import { formatMonthOf } from '@/lib/dates';
import { ArrowUpRightIcon, PlatformLogo } from './icons';

/**
 * Every article, newest first, with the date its publisher shows. A white section: the
 * numbers first, then one row per article with its site's logo, its date and a line on
 * what it covers. The whole row is the link, and the arrow says so on touch screens too.
 */
export function Writing({ writing }: { writing: WritingContent }) {
  return (
    <section id="writing" aria-labelledby="writing-title" className="on-card bg-card text-ink">
      <div className="wrap grid gap-7 py-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-14 lg:py-16">
        <div className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <h2
            id="writing-title"
            className="text-[clamp(1.875rem,4.5vw,2.25rem)] tracking-[-0.03em]"
          >
            Writing
          </h2>
          <dl className="grid grid-cols-2 gap-3">
            {writing.stats.map((stat) => (
              <div
                key={stat.label}
                className="grid content-start gap-1.5 rounded-2xl bg-card-soft px-4 pt-4 pb-3"
              >
                <dt className="row-start-2 text-sm leading-snug text-ink-soft">{stat.label}</dt>
                <dd className="row-start-1 font-display text-[clamp(1.75rem,6vw,2.125rem)] leading-none font-extrabold tracking-[-0.03em]">
                  {stat.value}
                </dd>
                {stat.link && (
                  <dd className="row-start-3 text-sm">
                    <SmartLink href={stat.link.href} className="card-link">
                      {stat.link.label}
                      <ArrowUpRightIcon size={14} weight="bold" aria-hidden="true" />
                    </SmartLink>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </div>
        <ol className="min-w-0 border-t border-rule">
          {writing.articles.map((article) => (
            <li
              key={article.href}
              className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-rule py-4 sm:gap-x-5 sm:py-5"
            >
              <p className="col-span-2 flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
                <span className="text-ink">
                  <PlatformLogo platform={article.platform} size={16} />
                </span>
                <span>{article.publisher}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={article.published}>{formatMonthOf(article.published)}</time>
              </p>
              <h3 className="col-start-1 text-[1.0625rem] leading-snug font-bold tracking-[-0.01em] sm:text-lg">
                <SmartLink
                  href={article.href}
                  className="underline-offset-4 group-hover:underline after:absolute after:inset-0"
                >
                  {article.title}
                </SmartLink>
              </h3>
              <p className="col-start-1 text-sm text-ink-soft sm:text-[15px]">{article.summary}</p>
              <span
                aria-hidden="true"
                className="col-start-2 row-span-2 row-start-2 flex size-8 items-center justify-center rounded-full text-ink shadow-[inset_0_0_0_1.5px_var(--color-rule)] transition-colors group-hover:bg-ink group-hover:text-white group-hover:shadow-none sm:size-10"
              >
                <ArrowUpRightIcon
                  size={16}
                  weight="bold"
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
