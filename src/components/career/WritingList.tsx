import type { Writing } from '@/content';
import { SmartLink } from '@/components/SmartLink';
import { formatMonthOf } from '@/lib/dates';

/** The articles worth reading today, newest first, each with its date and a line on what it covers. */
export function WritingList({ writing }: { writing: Writing }) {
  return (
    <section
      id="writing"
      aria-labelledby="writing-title"
      className="mx-auto max-w-310 px-[max(1rem,3vw)] pt-4 pb-16"
    >
      <div className="mb-6 flex flex-col gap-2">
        <h2 id="writing-title" className="font-display text-[clamp(28px,4vw,34px)] font-bold">
          Writing
        </h2>
        <p className="max-w-[62ch] text-soft">
          {writing.summary}{' '}
          <SmartLink href={writing.proof.href} className="underline underline-offset-4">
            {writing.proof.label}
          </SmartLink>
        </p>
      </div>
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {writing.articles.map((article) => (
          <li key={article.href} className="min-w-0">
            {/* The whole card is the link, and it says so: phones have no hover to hint it. */}
            <article className="relative flex h-full flex-col gap-1.5 bg-panel p-5 transition-colors cut-16 has-[a:focus-visible]:shadow-[inset_0_0_0_2px_var(--color-ink)] has-[a:hover]:bg-hover">
              <p className="flex items-baseline justify-between gap-3 font-mono text-xs text-muted">
                <span>{article.publisher}</span>
                <time dateTime={article.published} className="flex-none">
                  {formatMonthOf(article.published)}
                </time>
              </p>
              <h3 className="font-display text-lg leading-snug font-semibold text-balance">
                <SmartLink
                  href={article.href}
                  className="text-ink no-underline decoration-accent underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:underline focus-visible:outline-none"
                >
                  {article.title}
                </SmartLink>
              </h3>
              <p className="text-[15px] text-soft">{article.summary}</p>
              <p
                aria-hidden="true"
                className="mt-auto flex items-center gap-1.5 pt-2 font-mono text-[13px] text-accent"
              >
                Read
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="stroke-current"
                >
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
