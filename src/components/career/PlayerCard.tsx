import Image from 'next/image';
import type { Profile } from '@/content';
import { asset } from '@/lib/paths';
import { CareerLevelBadge, CareerMeter } from './CareerClock';
import { GameLabel } from './GameLabel';

interface PlayerCardProps {
  profile: Profile;
  buildMonth: string;
}

/** The hero's player card: who, what class, live career level, stats and tools. */
export function PlayerCard({ profile, buildMonth }: PlayerCardProps) {
  const clock = { start: profile.careerStart, buildMonth };
  return (
    <div className="flex min-w-0 flex-col gap-6 bg-panel p-7 cut-16">
      <div className="flex flex-wrap items-center gap-5.5">
        <div className="relative flex-none">
          <Image
            src={asset('/images/rishabh.jpg')}
            alt={profile.name}
            width={116}
            height={116}
            className="block size-29 object-cover cut-16"
            unoptimized
          />
          <span className="game-only">
            <CareerLevelBadge {...clock} />
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-display text-[28px] leading-tight font-bold">{profile.name}</p>
          <p className="text-[15px] text-soft">
            <span className="game-only">Class: </span>Backend &amp; Applied AI,{' '}
            {profile.titleSuffix.toLowerCase()}
          </p>
          <p className="text-[15px] text-muted">
            {profile.location} · {profile.availability.toLowerCase()}
          </p>
        </div>
      </div>

      <div className="game-only">
        <CareerMeter {...clock} />
      </div>

      <dl className="grid grid-cols-3 gap-4">
        {profile.stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-0.5">
            <dt className="text-[13px] leading-snug text-muted">{stat.label}</dt>
            <dd className="font-display text-[26px] font-bold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2.5">
        <p className="text-[13px] text-muted">
          <GameLabel game="Equipped" plain="Main tools" />
        </p>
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
