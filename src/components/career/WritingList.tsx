import type { Writing } from '@/content';
import { SmartLink } from '@/components/SmartLink';

/** Every article, as the old site listed them, each with a line on what it covers. */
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
      {/* The newest article spans the row, so seven articles fill even rows of two or three. */}
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {writing.articles.map((article) => (
          <li key={article.href} className="min-w-0 md:first:col-span-2 lg:first:col-span-3">
            <article className="flex h-full flex-col gap-1.5 bg-panel p-5 cut-16">
              <p className="font-mono text-xs text-muted">{article.publisher}</p>
              <h3 className="font-display text-lg leading-snug font-semibold text-balance">
                <SmartLink
                  href={article.href}
                  className="text-ink no-underline decoration-accent underline-offset-4 hover:underline"
                >
                  {article.title}
                </SmartLink>
              </h3>
              <p className="text-[15px] text-soft">{article.summary}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
