import { SmartLink } from '@/components/SmartLink';
import type { Writing as WritingContent } from '@/content';
import { formatMonthOf } from '@/lib/dates';
import { ArrowUpRightIcon, CaretDownIcon, PlatformLogo } from './icons';

/**
 * My articles, newest first, each with the date its publisher shows. One big card on the
 * table: the numbers, then the three best, then the rest under "more articles" (a plain
 * <details>, so it opens without JavaScript and every article stays in the page).
 */
export function Writing({ writing }: { writing: WritingContent }) {
  const first = writing.articles.filter((article) => article.featured);
  const more = writing.articles.filter((article) => !article.featured);
  return (
    <section id="writing" aria-labelledby="writing-title" className="wrap pt-6 pb-14 lg:pb-20">
      <div className="on-card card-face grid gap-7 rounded-[24px] px-5 py-8 shadow-[0_30px_50px_-16px_rgb(3_20_14/0.8)] sm:rounded-[28px] sm:p-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14 lg:p-14">
        <div className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <h2 id="writing-title" className="section-title">
            Writing
          </h2>
          <dl className="grid grid-cols-2 gap-3">
            {writing.stats.map((stat) => (
              <div
                key={stat.label}
                className="grid content-start gap-1.5 border-t border-rule pt-3"
              >
                <dt className="row-start-2 text-sm leading-snug text-ink-soft">{stat.label}</dt>
                <dd className="row-start-1 font-display text-[clamp(2rem,7vw,2.5rem)] leading-none font-extrabold">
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
        <div className="min-w-0">
          <ol className="border-t border-rule">
            {first.map((article) => (
              <ArticleRow key={article.href} article={article} />
            ))}
          </ol>
          {more.length > 0 && (
            <details className="group/more">
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-1.5 pt-2 font-semibold text-link underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                {more.length} more articles
                <CaretDownIcon
                  size={16}
                  weight="bold"
                  aria-hidden="true"
                  className="group-open/more:rotate-180 motion-safe:transition-transform"
                />
              </summary>
              <ol className="mt-2 border-t border-rule">
                {more.map((article) => (
                  <ArticleRow key={article.href} article={article} />
                ))}
              </ol>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * One article: its site's logo, its date and a line on what it covers. The whole row is
 * the link, and the arrow says so on touch screens too.
 */
function ArticleRow({ article }: { article: WritingContent['articles'][number] }) {
  return (
    <li className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-rule py-4 sm:gap-x-5 sm:py-5">
      <p className="col-span-2 flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
        <span className="text-ink">
          <PlatformLogo platform={article.platform} size={16} />
        </span>
        <span>{article.publisher}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={article.published}>{formatMonthOf(article.published)}</time>
      </p>
      <h3 className="col-start-1 text-[1.3125rem] leading-[1.1] sm:text-[1.5rem]">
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
  );
}
