import { SmartLink } from '@/components/SmartLink';
import { GitHubLogo, ListIcon, XIcon } from './icons';
import { Menu } from './Menu';
import { NAV_SECTIONS, SECTIONS } from './sections';
import { SeenCounter, SeenMark } from './SeenCounter';

/**
 * The sticky header: the card mark and name, then the nav and GitHub from 1024px.
 * Below that, a GitHub button and the menu. It is always one row, and the only GitHub
 * link at the top of the page: one per screen is enough.
 */
export function SiteHeader({
  name,
  initials,
  github,
}: {
  name: string;
  initials: string;
  github: string;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-night">
      <div className="wrap flex h-(--header-h) items-center gap-2 lg:gap-7">
        <a
          href="#top"
          className="flex min-w-0 flex-1 items-center gap-2.5 text-white no-underline lg:flex-none lg:gap-3"
        >
          <span className="mark" aria-hidden="true">
            <span>{initials}</span>
          </span>
          <span className="truncate font-display text-[20px] leading-none font-extrabold tracking-[0.01em] lg:text-[25px]">
            {name}
          </span>
        </a>

        <nav
          aria-label="Sections"
          className="hidden flex-1 gap-5.5 text-[15px] whitespace-nowrap lg:flex"
        >
          {NAV_SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="inline-flex min-h-11 items-center font-medium text-mist no-underline hover:text-white hover:underline hover:underline-offset-4"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <SeenCounter className="hidden xl:inline-flex" />

        <SmartLink href={github} className="btn btn-ghost hidden min-h-11 px-4 lg:inline-flex">
          <GitHubLogo size={18} />
          GitHub
        </SmartLink>
        <SmartLink
          href={github}
          aria-label="GitHub profile"
          className="icon-btn max-[359px]:hidden lg:hidden"
        >
          <GitHubLogo size={20} />
        </SmartLink>

        <Menu
          openIcon={<ListIcon size={22} weight="bold" aria-hidden="true" />}
          closeIcon={<XIcon size={22} weight="bold" aria-hidden="true" />}
        >
          <nav aria-label="Menu" className="wrap flex flex-col pt-2 pb-5">
            <SeenCounter long className="flex py-3" />
            <ul>
              {SECTIONS.map((section) => (
                <li key={section.id} className="border-t border-line">
                  <a
                    href={`#${section.id}`}
                    className="flex min-h-13 items-center justify-between font-display text-[22px] font-extrabold text-white no-underline"
                  >
                    {section.label}
                    <SeenMark id={section.id} />
                  </a>
                </li>
              ))}
            </ul>
            {/* Only where the header's GitHub button is hidden to fit the name. */}
            <SmartLink href={github} className="btn btn-white mt-3.5 min-h-13 min-[360px]:hidden">
              <GitHubLogo size={20} />
              My GitHub
            </SmartLink>
          </nav>
        </Menu>
      </div>
    </header>
  );
}
