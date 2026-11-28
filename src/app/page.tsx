import { Achievements } from '@/components/career/Achievements';
import { CareerYears } from '@/components/career/CareerClock';
import { HudBar } from '@/components/career/HudBar';
import { Inventory } from '@/components/career/Inventory';
import { OldSaves } from '@/components/career/OldSaves';
import { PlayerCard } from '@/components/career/PlayerCard';
import { QuestLog } from '@/components/career/QuestLog';
import { Research } from '@/components/career/Research';
import type { QuestView } from '@/components/career/QuestLog';
import { SiteFooter } from '@/components/career/SiteFooter';
import { SkillTree } from '@/components/career/SkillTree';
import { WritingList } from '@/components/career/WritingList';
import {
  achievements,
  archive,
  experience,
  profile,
  projects,
  publications,
  writing,
} from '@/content';
import { monthKey } from '@/lib/career';
import { formatRange, shortRange } from '@/lib/dates';
import { personJsonLd, serializeJsonLd } from '@/lib/structured-data';

const quests: QuestView[] = experience.map((role) => ({
  id: role.id,
  role: role.role,
  org: role.org,
  period: formatRange(role.start, role.end),
  years: shortRange(role.start, role.end),
  tab: role.quest.tab,
  tabOrg: role.quest.tabOrg,
  xp: role.quest.xp,
  active: role.end === null,
  summary: role.summary,
  highlights: role.highlights,
  stack: role.stack,
  links: role.links,
}));

/** Career Mode: the portfolio as a game HUD that still reads like a résumé. */
export default function HomePage() {
  // The static HTML carries the build month; the browser moves it to today.
  const buildMonth = monthKey(new Date());
  const firstQuestId = quests[0]?.id ?? '';

  return (
    <>
      <script
        type="application/ld+json"
        // Escaped by serializeJsonLd, so content can't break out of the tag.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd(profile)) }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:bg-ink focus:px-3 focus:py-2 focus:text-ground"
      >
        Skip to content
      </a>

      <HudBar name={profile.name} cvUrl={profile.cvUrl} firstQuestId={firstQuestId} />

      <main id="main">
        <section
          id="top"
          aria-labelledby="headline"
          className="mx-auto grid max-w-310 items-center gap-12 px-[max(1rem,3vw)] pt-[clamp(40px,8vw,72px)] pb-14 lg:grid-cols-2"
        >
          <div className="flex min-w-0 flex-col gap-6">
            <h1
              id="headline"
              className="font-display text-[clamp(40px,5vw,62px)] leading-[1.04] font-bold tracking-tight text-balance"
            >
              {profile.headline}
            </h1>
            <p className="max-w-[44ch] text-[19px] text-soft">
              <CareerYears
                text={profile.summary}
                start={profile.careerStart}
                buildMonth={buildMonth}
              />
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#quests"
                className="press inline-flex min-h-12 items-center bg-accent px-5.5 font-display text-[17px] font-bold text-on-accent no-underline cut-8"
              >
                Open quest log
              </a>
              {/* The CV is always in the top bar, so the hero's second action is the paper. */}
              <a
                href="#research"
                className="press frame-8 inline-flex min-h-12 items-center px-5.5 font-display text-[17px] font-semibold text-ink no-underline hover:[--fill:var(--color-hover)]"
              >
                Read the paper
              </a>
            </div>
          </div>
          <PlayerCard profile={profile} buildMonth={buildMonth} />
        </section>

        <Research papers={publications} />
        <Achievements items={achievements} />
        <QuestLog quests={quests} />
        <SkillTree skills={profile.skills} />
        <Inventory projects={projects} />
        <WritingList writing={writing} />
        <OldSaves items={archive} trophies={profile.trophies} />
      </main>

      <SiteFooter profile={profile} />
    </>
  );
}
