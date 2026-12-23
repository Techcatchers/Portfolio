import Image from 'next/image';
import { SmartLink } from '@/components/SmartLink';
import type { Profile } from '@/content';
import { webpSrcSet } from '@/lib/images';
import { asset } from '@/lib/paths';
import { CardIndex } from './CardIndex';
import { CareerYears } from './CareerYears';

const PHOTO = '/images/rishabh.jpg';
const PHOTO_SIZES = '(min-width: 1024px) 240px, 104px';

/**
 * The opening: the headline, who I am in a line, and a playing card with my photo, my
 * initials in its corners. On phones the card lies across the column under the words;
 * from 1024px it stands beside them, turned a little, under the lamp.
 */
export function Hero({
  profile,
  initials,
  buildMonth,
}: {
  profile: Profile;
  initials: string;
  buildMonth: string;
}) {
  const clock = { start: profile.careerStart, buildMonth };
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="wrap grid items-center gap-x-12 gap-y-5 pt-8 pb-11 sm:pt-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-y-6.5 lg:pt-20 lg:pb-12"
    >
      <div className="flex min-w-0 flex-col gap-5 lg:gap-6.5 lg:self-end">
        <h1
          id="hero-title"
          className="text-[clamp(2.625rem,12vw,5.5rem)] leading-[1.02] lg:text-[clamp(4rem,6.2vw,5.5rem)]"
        >
          {profile.headline}
        </h1>
        <p className="max-w-[44ch] text-base leading-normal text-pretty text-mist lg:text-[19px]">
          <CareerYears text={profile.lede} {...clock} />
        </p>
      </div>

      <div className="hero-card pc card-face on-card lg:row-span-2">
        <CardIndex value={initials} />
        {/* The headline is the largest paint, so the photo loads at normal priority. */}
        <picture className="contents">
          <source type="image/webp" srcSet={webpSrcSet(PHOTO)} sizes={PHOTO_SIZES} />
          <Image
            src={asset(PHOTO)}
            alt={profile.name}
            width={460}
            height={460}
            sizes={PHOTO_SIZES}
            className="hero-photo"
            loading="eager"
            unoptimized
          />
        </picture>
        {/* From 1024px the text keeps clear of the lower corner's index. */}
        <div className="min-w-0 lg:pr-7">
          <p className="font-display text-[23px] leading-none font-extrabold lg:mt-3.5 lg:text-[32px]">
            {profile.name}
          </p>
          <p className="mt-1.5 text-sm leading-snug text-ink-muted lg:mt-1">{profile.title}</p>
          {/* Where I am and how I work, here only: the intro above doesn't repeat it. */}
          <p className="mt-2.5 text-[13px] leading-snug font-semibold text-ink-soft lg:mt-3">
            {profile.location}
            <br />
            {profile.availability}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 lg:self-start">
        <SmartLink href={profile.cvUrl} className="btn btn-lime min-h-13 px-7">
          Get CV
        </SmartLink>
        <a href={`mailto:${profile.email}`} className="btn btn-ghost min-h-13 px-6.5">
          Email me
        </a>
        <a
          href="#research"
          className="col-span-2 inline-flex min-h-11 items-center justify-center px-2 font-semibold text-white underline underline-offset-[5px]"
        >
          Read the paper
        </a>
      </div>
    </section>
  );
}
