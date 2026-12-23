import { SmartLink } from '@/components/SmartLink';
import type { Profile, Site } from '@/content';
import { CareerYears } from './CareerYears';
import { ArrowUpIcon, ProfileLogo, profileName } from './icons';

/**
 * The footer: my bio in a few short paragraphs, then contact on a green card (lime never sits on
 * white): email first, the CV second, the address as text for anyone who'd rather copy
 * it, then the profiles as logos, always on one row: from 320px up, five 44px circles
 * fit, so the row never wraps. The Contact links land on the card, not on About me.
 */
export function SiteFooter({
  profile,
  about,
  contact,
  buildMonth,
}: {
  profile: Profile;
  about: Site['about'];
  contact: Site['contact'];
  /** The month the page was built, `YYYY-MM`, for the years in the bio. */
  buildMonth: string;
}) {
  return (
    <footer className="lamp-pool border-t border-line">
      <div className="wrap flex flex-col gap-7 pt-14 pb-7 lg:pt-18">
        <section
          aria-labelledby="about-title"
          className="grid gap-3 pb-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-10"
        >
          <h2 id="about-title" className="eyebrow text-lime lg:pt-1.5">
            About me
          </h2>
          <div className="flex max-w-[56ch] flex-col gap-4 text-[clamp(1rem,2.4vw,1.125rem)] leading-normal text-white">
            {about.map((paragraph) => (
              <p key={paragraph} className="text-pretty">
                {paragraph.includes('{years}') ? (
                  <CareerYears
                    text={paragraph}
                    start={profile.careerStart}
                    buildMonth={buildMonth}
                  />
                ) : (
                  paragraph
                )}
              </p>
            ))}
          </div>
        </section>
        <section
          id="contact"
          aria-labelledby="contact-title"
          className="grid gap-x-14 gap-y-9 rounded-3xl border border-line bg-felt p-5 min-[400px]:p-6 sm:p-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
        >
          <div className="flex min-w-0 flex-col gap-4">
            <p className="eyebrow text-lime">Contact</p>
            <h2 id="contact-title" className="text-[clamp(2.25rem,7vw,3.5rem)] leading-[1.05]">
              {contact.heading}
            </h2>
            <p className="max-w-[46ch] text-mist">{contact.text}</p>
            <div className="flex flex-wrap gap-3">
              <a href={`mailto:${profile.email}`} className="btn btn-lime max-sm:flex-1">
                Email me
              </a>
              <SmartLink href={profile.cvUrl} className="btn btn-ghost max-sm:flex-1">
                Get CV
              </SmartLink>
            </div>
            <p className="text-sm text-mist">
              Or write me at{' '}
              <span className="font-semibold [overflow-wrap:anywhere] text-white select-all">
                {profile.email}
              </span>
            </p>
          </div>
          <nav aria-labelledby="profiles-title" className="flex flex-col justify-center gap-2.5">
            <p id="profiles-title" className="eyebrow text-lime">
              Find me on
            </p>
            <ul className="flex gap-1.5 min-[400px]:gap-2.5 sm:gap-3">
              {profile.socials.map((social) => (
                <li key={social.href}>
                  <SmartLink
                    href={social.href}
                    aria-label={profileName(social.label)}
                    title={profileName(social.label)}
                    className="icon-btn size-11 shadow-[inset_0_0_0_2px_var(--color-edge)] min-[400px]:size-12 sm:size-13"
                  >
                    <ProfileLogo label={social.label} />
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>
        </section>
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-mist">
          <p>
            © {new Date().getFullYear()} {profile.name} · {profile.location}
          </p>
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-1.5 text-white underline underline-offset-4"
          >
            Back to top
            <ArrowUpIcon size={14} weight="bold" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
