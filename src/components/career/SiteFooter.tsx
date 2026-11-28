import type { Profile } from '@/content';
import { SmartLink } from '@/components/SmartLink';
import { GameLabel } from './GameLabel';

export function SiteFooter({ profile }: { profile: Profile }) {
  return (
    <footer id="contact" className="border-t border-line">
      <div className="mx-auto flex max-w-310 flex-wrap items-center justify-between gap-5 px-[max(1rem,3vw)] pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-[28px] font-bold">
            <GameLabel game="Party up" plain="Contact" />
          </h2>
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex min-h-11 items-center font-mono text-[15px] [overflow-wrap:anywhere]"
          >
            {profile.email}
          </a>
        </div>
        <ul aria-label="Profiles" className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          {profile.socials.map((social) => (
            <li key={social.href}>
              <SmartLink
                href={social.href}
                className="inline-flex min-h-11 items-center text-soft hover:text-ink"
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
