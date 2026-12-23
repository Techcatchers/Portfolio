import { PlayBadge } from '@/components/PlayBadge';
import { Screenshot } from '@/components/Screenshot';
import { SmartLink } from '@/components/SmartLink';
import { VideoFacade } from '@/components/VideoFacade';
import type { ArchiveItem, Project } from '@/content';
import { DeckButtons } from './DeckButtons';
import { ArrowUpRightIcon, GitHubLogo } from './icons';

const isPlayStore = (href: string) => href.startsWith('https://play.google.com/');

/**
 * Vaultie Trades first, then recent projects, then the 2017 to 2019 work with every
 * write-up and demo. On phones each group of cards is a deck that swipes sideways; from
 * 768px the recent projects are a grid, and the earlier ones stay a deck, like Experience.
 */
/** How wide the Vaultie Trades trailer shows: the card less its padding, 610px at most. */
const TRAILER_SIZES = '(min-width: 1024px) 610px, calc(100vw - 3.25rem)';
/** How wide a demo or screenshot shows on an Earlier projects card: 188px to 300px. */
const CARD_PICTURE_SIZES = '(min-width: 768px) 300px, calc(100vw - 8.25rem)';

export function Projects({
  projects,
  archive,
  github,
  earlierIntro,
}: {
  projects: readonly Project[];
  archive: readonly ArchiveItem[];
  github: string;
  earlierIntro: string;
}) {
  const featured = projects.find((project) => project.featured);
  const others = projects.filter((project) => !project.featured);
  // Newest first; projects from the same year keep their order in archive.json.
  const earlier = [...archive].sort((a, b) => b.year - a.year);
  const years = archive.map((item) => item.year);
  const span = `${String(Math.min(...years))} to ${String(Math.max(...years))}`;

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="lamp-pool flex flex-col gap-5 pt-10 pb-14"
    >
      <div className="wrap flex flex-wrap items-center justify-between gap-4">
        <h2 id="projects-title" className="section-title">
          Projects
        </h2>
        <SmartLink href={github} className="btn btn-white min-h-12 px-5">
          <GitHubLogo />
          <span className="sm:hidden">All on GitHub</span>
          <span className="max-sm:hidden">All my code on GitHub</span>
          <ArrowUpRightIcon size={16} weight="bold" aria-hidden="true" />
        </SmartLink>
      </div>

      {featured && (
        <div className="wrap">
          <FeaturedProject project={featured} />
        </div>
      )}

      <ul className="deck deck-grid" aria-label="More projects">
        {others.map((project) => (
          <li key={project.id}>
            <article className="on-card card-face flex flex-col gap-2 rounded-[18px] p-5.5 shadow-[0_14px_28px_rgb(3_20_14/0.45)]">
              <p className="text-[13px] font-semibold text-ink-muted">{project.kind}</p>
              <h3 className="text-[1.625rem] leading-[1.05] sm:text-[1.75rem]">{project.name}</h3>
              <p className="text-[15px] text-ink-soft">{project.summary}</p>
              <Highlights points={project.highlights} />
              <CardLinks links={project.links} />
            </article>
          </li>
        ))}
      </ul>

      <div className="wrap mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h3 className="text-[clamp(1.75rem,5vw,2.125rem)] leading-[1.05]">
            Earlier projects, {span}
          </h3>
          <p className="text-[15px] text-mist">{earlierIntro}</p>
        </div>
        <DeckButtons deckId="earlier" prevLabel="Previous project" nextLabel="Next project" />
      </div>
      {/* A deck at every width, like Experience: older work to browse, not a wall of it. */}
      <ul id="earlier" className="deck" aria-label={`Earlier projects, ${span}`}>
        {earlier.map((item) => (
          <li key={item.id}>
            <article className="on-card flex flex-col gap-2 rounded-[18px] bg-card-sage p-5 text-ink">
              {item.video && (
                <div className="mb-2">
                  <VideoFacade video={item.video} sizes={CARD_PICTURE_SIZES} />
                </div>
              )}
              {item.screenshot && (
                <div className="mb-2">
                  <Screenshot
                    src={item.screenshot.src}
                    alt={item.screenshot.alt}
                    sizes={CARD_PICTURE_SIZES}
                  />
                </div>
              )}
              <p className="flex min-h-5 items-center justify-between gap-2 text-[13px] font-semibold text-ink-muted">
                <span>{item.when ?? item.year}</span>
                {item.badge && (
                  <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </p>
              <h4 className="text-[1.5rem] leading-[1.05] sm:text-[1.625rem]">{item.name}</h4>
              <p className="text-[15px] text-ink-soft">{item.summary}</p>
              <Highlights points={item.highlights} />
              <p className="text-[13px] text-ink-muted">{item.stack.join(' · ')}</p>
              {item.links.length > 0 && <CardLinks links={item.links} />}
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FeaturedProject({ project }: { project: Project }) {
  const store = project.links.find((link) => isPlayStore(link.href));
  const otherLinks = project.links.filter((link) => !isPlayStore(link.href));
  return (
    <article
      aria-labelledby={`${project.id}-title`}
      className="deal on-card card-face grid overflow-hidden rounded-[22px] shadow-[0_30px_50px_-16px_rgb(3_20_14/0.8)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
    >
      {project.video && (
        <div className="grid content-center bg-card-sage p-3 sm:p-4">
          <VideoFacade video={project.video} sizes={TRAILER_SIZES} vaultie />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-3 p-5 sm:p-8">
        <p className="text-sm font-semibold text-ink-muted">
          {project.kind}
          {project.credit === 'solo' && ' · Solo'}
        </p>
        <h3
          id={`${project.id}-title`}
          className="text-[clamp(1.875rem,4.5vw,2.25rem)] leading-[1.05]"
        >
          {project.name}
        </h3>
        <p className="text-ink-soft">{project.summary}</p>
        {project.timeline && (
          <ol
            aria-label={`${project.name} timeline`}
            className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2 text-[13px] leading-snug"
          >
            {project.timeline.map((step, index, steps) => {
              const latest = index === steps.length - 1;
              return (
                <li
                  key={step.when}
                  className={`rounded-[10px] p-2 ${latest ? 'bg-felt text-white' : 'bg-card-soft'}`}
                >
                  <strong className={`block ${latest ? 'text-lime' : ''}`}>{step.when}</strong>
                  {step.what}
                </li>
              );
            })}
          </ol>
        )}
        <p className="text-[13px] text-ink-muted">{project.stack.join(' · ')}</p>
        {otherLinks.length > 0 && <CardLinks links={otherLinks} />}
        {store && <PlayBadge href={store.href} />}
      </div>
    </article>
  );
}

function CardLinks({ links }: { links: Project['links'] }) {
  if (links.length === 0) return null;
  return (
    <p className="mt-auto flex flex-wrap gap-x-4 pt-1.5 text-[15px]">
      {links.map((link) => (
        <SmartLink key={link.href} href={link.href} className="card-link">
          {link.label}
          <ArrowUpRightIcon size={14} weight="bold" aria-hidden="true" />
        </SmartLink>
      ))}
    </p>
  );
}

/** A card's points under its summary. */
function Highlights({ points }: { points: readonly string[] }) {
  if (points.length === 0) return null;
  return (
    <ul className="flex list-disc flex-col gap-1 pl-4.5 text-sm text-ink-soft lg:text-[15px]">
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}
