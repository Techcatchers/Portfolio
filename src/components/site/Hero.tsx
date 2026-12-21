import Image from 'next/image';
import type { Profile } from '@/content';
import { webpSrcSet } from '@/lib/images';
import { asset } from '@/lib/paths';
import { CareerYears } from './CareerYears';

const PHOTO = '/images/rishabh.jpg';
const PHOTO_SIZES = '(min-width: 1024px) 260px, 100px';

/**
 * The opening: who I am in one line, and a stack of cards with my photo and three
 * numbers. On phones the stack is one wide card under the words; from 1024px it stands
 * beside them.
 */
export function Hero({ profile, buildMonth }: { profile: Profile; buildMonth: string }) {
  const clock = { start: profile.careerStart, buildMonth };
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="wrap grid items-center gap-x-14 gap-y-6 pt-7 pb-10 sm:pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:pt-20 lg:pb-16"
    >
      <div className="flex min-w-0 flex-col gap-4 lg:gap-5.5 lg:self-end">
        <p className="eyebrow text-lime">{profile.title}</p>
        <h1
          id="hero-title"
          className="text-[clamp(2.25rem,7.4vw,4.125rem)] leading-[1.02] font-extrabold tracking-[-0.035em]"
        >
          {profile.headline}
        </h1>
        <p className="max-w-[40ch] text-mist lg:text-[19px]">
          <CareerYears text={profile.summary} {...clock} /> {profile.location}.{' '}
          {profile.availability}.
        </p>
      </div>

      <div className="stack lg:row-span-2">
        <div className="stack-card on-card">
          <div className="relative">
            {/* The headline is the largest paint, so the photo loads at normal priority. */}
            <picture className="contents">
              <source type="image/webp" srcSet={webpSrcSet(PHOTO)} sizes={PHOTO_SIZES} />
              <Image
                src={asset(PHOTO)}
                alt={profile.name}
                width={460}
                height={460}
                sizes={PHOTO_SIZES}
                className="stack-photo"
                loading="eager"
                unoptimized
              />
            </picture>
            <span className="absolute top-2.5 left-2.5 hidden rounded-full bg-lime px-2.5 py-0.5 font-mono text-xs text-on-lime lg:inline">
              <CareerYears text="{years}+ years" {...clock} />
            </span>
          </div>
          <p className="hidden font-display text-[22px] font-extrabold tracking-[-0.02em] lg:block">
            {profile.name}
          </p>
          <dl className="flex min-w-0 flex-col gap-1.5 text-sm">
            {profile.stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-baseline justify-between gap-3 border-t border-rule pt-1.5 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-1.5"
              >
                <dt className="min-w-0 text-ink-muted">{stat.label}</dt>
                <dd className="flex-none font-bold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 lg:self-start">
        <a href={profile.cvUrl} className="btn btn-lime">
          Get CV
        </a>
        <a href={`mailto:${profile.email}`} className="btn btn-ghost">
          Email me
        </a>
        <a
          href="#research"
          className="col-span-2 inline-flex min-h-11 items-center justify-center font-semibold text-white underline underline-offset-4"
        >
          Read the paper
        </a>
      </div>
    </section>
  );
}
