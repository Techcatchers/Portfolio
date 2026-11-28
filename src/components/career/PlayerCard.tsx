import Image from 'next/image';
import type { Profile } from '@/content';
import { asset } from '@/lib/paths';
import { CareerLevelBadge, CareerMeter } from './CareerClock';

interface PlayerCardProps {
  profile: Profile;
  buildMonth: string;
}

/** The hero's player card: who, what class, live career level, stats and tools. */
export function PlayerCard({ profile, buildMonth }: PlayerCardProps) {
  const clock = { start: profile.careerStart, buildMonth };
  return (
    <div className="flex min-w-0 flex-col gap-6 bg-panel p-5 cut-16 sm:p-7">
      <div className="flex items-center gap-4 sm:gap-5.5">
        <div className="relative flex-none">
          <Image
            src={asset('/images/rishabh.jpg')}
            alt={profile.name}
            width={116}
            height={116}
            className="block size-20 object-cover cut-16 sm:size-29"
            unoptimized
          />
          <CareerLevelBadge {...clock} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-display text-[clamp(22px,6vw,28px)] leading-tight font-bold">
            {profile.name}
          </p>
          <p className="text-sm text-soft sm:text-[15px]">
            Class: Backend &amp; Applied AI,{' '}
            <span className="whitespace-nowrap">{profile.titleSuffix.toLowerCase()}</span>
          </p>
          <p className="text-sm text-muted sm:text-[15px]">
            {profile.location} · {profile.availability.toLowerCase()}
          </p>
        </div>
      </div>

      <CareerMeter {...clock} />

      <dl className="grid grid-cols-3 gap-4">
        {profile.stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse justify-end gap-0.5">
            <dt className="text-[13px] leading-snug text-muted">{stat.label}</dt>
            <dd className="font-display text-[26px] font-bold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2.5">
        <p className="text-[13px] text-muted">Equipped</p>
        <ul className="flex flex-wrap gap-2">
          {profile.equipped.map((tool) => (
            <li key={tool} className="bg-raised px-3 py-1.5 text-sm cut-8">
              {tool}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
