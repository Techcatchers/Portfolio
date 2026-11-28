import type { Profile } from '@/content';
import { SmartLink } from '@/components/SmartLink';

/** The page's last screen: two clear actions, the address as text to copy, and the profiles. */
export function SiteFooter({ profile }: { profile: Profile }) {
  return (
    <footer id="contact" className="border-t border-line bg-sunk">
      <div className="mx-auto flex max-w-310 flex-col gap-8 px-[max(1rem,3vw)] pt-12 pb-[max(3rem,env(safe-area-inset-bottom))] lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-[clamp(28px,4vw,34px)] font-bold">Party up</h2>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="press inline-flex min-h-12 items-center bg-accent px-5.5 font-display text-[17px] font-bold text-on-accent no-underline cut-8"
            >
              Email me
            </a>
            <a
              href={profile.cvUrl}
              className="press frame-8 inline-flex min-h-12 items-center px-5.5 font-display text-[17px] font-semibold text-ink no-underline [--fill:var(--color-sunk)] hover:[--fill:var(--color-hover)]"
            >
              Get CV
            </a>
          </div>
          <p className="font-mono text-sm [overflow-wrap:anywhere] text-soft select-all">
            {profile.email}
          </p>
        </div>
        <ul aria-label="Profiles" className="flex flex-wrap gap-2">
          {profile.socials.map((social) => (
            <li key={social.href}>
              <SmartLink
                href={social.href}
                className="press frame-8 inline-flex min-h-11 items-center px-4 text-[15px] text-body no-underline [--fill:var(--color-sunk)] [--frame-width:1px] [--frame:var(--color-track)] hover:text-ink hover:[--frame:var(--color-accent)]"
              >
                {social.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
