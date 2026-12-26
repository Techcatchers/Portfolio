import { Achievements } from '@/components/site/Achievements';
import { Experience } from '@/components/site/Experience';
import { Hero } from '@/components/site/Hero';
import { Projects } from '@/components/site/Projects';
import { Research } from '@/components/site/Research';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { Skills } from '@/components/site/Skills';
import { Writing } from '@/components/site/Writing';
import {
  achievements,
  archive,
  experience,
  profile,
  projects,
  publications,
  site,
  writing,
} from '@/content';
import { fillYears, monthKey } from '@/lib/career';
import { yearsSince } from '@/lib/dates';
import { serializeJsonLd, siteJsonLd } from '@/lib/structured-data';

/** The Plain Table: plain words on a card table. Every section reads without JavaScript. */
export default function HomePage() {
  // The static HTML carries the build month; the browser moves it to today.
  const buildMonth = monthKey(new Date());
  const github = profile.socials.find((social) => social.label === 'GitHub')?.href;
  if (!github)
    throw new Error('profile.json needs a GitHub link: the header shows it on every screen');
  const search = {
    title: site.search.title,
    description: fillYears(site.search.description, yearsSince(profile.careerStart)),
  };
  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('');

  return (
    <>
      <script
        type="application/ld+json"
        // Escaped by serializeJsonLd, so content can't break out of the tag.
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(siteJsonLd({ profile, roles: experience, projects, search })),
        }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-full focus:bg-lime focus:px-4 focus:py-2.5 focus:font-semibold focus:text-on-lime"
      >
        Skip to content
      </a>

      <SiteHeader name={profile.name} initials={initials} github={github} />

      <main id="main">
        <Hero profile={profile} initials={initials} buildMonth={buildMonth} />
        <Research papers={publications} intro={site.research} />
        <Achievements items={achievements} intro={site.achievements} />
        <Experience roles={experience} intro={site.experience} />
        <Skills skills={profile.skills} intro={site.skills} />
        <Projects
          projects={projects}
          archive={archive}
          github={github}
          earlierIntro={site.earlier}
        />
        <Writing writing={writing} />
      </main>

      <SiteFooter
        profile={profile}
        about={site.about}
        contact={site.contact}
        buildMonth={buildMonth}
      />
    </>
  );
}
