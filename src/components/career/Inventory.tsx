import type { CSSProperties } from 'react';
import type { Project, Writing } from '@/content';
import { PlayBadge } from '@/components/PlayBadge';
import { SmartLink } from '@/components/SmartLink';
import { TrailerFacade } from '@/components/TrailerFacade';
import { isPlaceholder } from '@/lib/placeholders';
import { GameLabel } from './GameLabel';

interface InventoryProps {
  projects: readonly Project[];
  writing: Writing;
}

const isPlayStore = (href: string) => href.startsWith('https://play.google.com/');

/** Projects: the featured game on the left, the rest stacked beside it. */
export function Inventory({ projects, writing }: InventoryProps) {
  const featured = projects.find((project) => project.featured);
  const others = projects.filter((project) => !project.featured);
  const rows = { '--rows': others.length + 1 } as CSSProperties;

  return (
    <section
      id="inventory"
      aria-labelledby="inventory-title"
      className="mx-auto max-w-310 px-[max(1rem,3vw)] pt-10 pb-16"
    >
      <h2 id="inventory-title" className="mb-6 font-display text-[clamp(28px,4vw,34px)] font-bold">
        <GameLabel game="Inventory" plain="Projects" />
      </h2>
      <ul className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {featured && (
          <li style={rows} className="lg:[grid-row:span_var(--rows)]">
            <FeaturedCard project={featured} />
          </li>
        )}
        {others.map((project) => (
          <li key={project.id}>
            <SmallCard
              kind={project.kind}
              name={project.name}
              summary={project.summary}
              links={project.links}
              note={project.venue}
            />
          </li>
        ))}
        <li>
          <SmallCard
            kind={writing.kind}
            name={writing.title}
            summary={writing.summary}
            links={[
              ...writing.articles.flatMap((article) =>
                article.short ? [{ label: article.short, href: article.href }] : [],
              ),
              writing.proof,
            ]}
          />
        </li>
      </ul>
    </section>
  );
}

function FeaturedCard({ project }: { project: Project }) {
  const store = project.links.find((link) => isPlayStore(link.href));
  const otherLinks = project.links.filter((link) => !isPlayStore(link.href));
  return (
    <article className="flex h-full min-w-0 flex-col bg-panel cut-16">
      {project.video && (
        <div className="p-3 pb-0 sm:p-4 sm:pb-0">
          <TrailerFacade video={project.video} />
        </div>
      )}
      <div className="flex flex-col gap-4 p-[clamp(20px,3vw,28px)]">
        <p className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
          <span className="game-only bg-accent px-2.5 py-0.5 text-xs font-semibold tracking-wider text-on-accent uppercase cut-8">
            Legendary item
          </span>
          <span className="text-sm text-muted">{project.kind}</span>
        </p>
        <h3 className="font-display text-[clamp(24px,3vw,30px)] leading-tight font-bold">
          {project.name}
        </h3>
        <p className="max-w-[60ch] text-body">{project.summary}</p>
        {project.timeline && (
          <ol
            aria-label={`${project.name} timeline`}
            className="grid grid-cols-1 gap-x-3 gap-y-3.5 min-[380px]:grid-cols-2 md:grid-cols-3"
          >
            {project.timeline.map((step, index, steps) => {
              const latest = index === steps.length - 1;
              return (
                <li
                  key={step.when}
                  className={`flex flex-col gap-0.5 border-t-2 pt-2.5 ${latest ? 'border-accent' : 'border-track'}`}
                >
                  <span
                    className={`font-display text-lg font-bold ${latest ? 'text-accent' : 'text-ink'}`}
                  >
                    {step.when}
                  </span>
                  <span className={`text-[13px] ${latest ? 'text-body' : 'text-muted'}`}>
                    {step.what}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        <ul aria-label="Built with" className="flex flex-wrap gap-2">
          {project.stack.map((tool) => (
            <li key={tool} className="bg-raised px-2.5 py-1 text-[13px] cut-8">
              {tool}
            </li>
          ))}
        </ul>
        {store && <PlayBadge href={store.href} />}
        {otherLinks.length > 0 && (
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {otherLinks.map((link) => (
              <li key={link.href}>
                <SmartLink href={link.href}>{link.label}</SmartLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

interface SmallCardProps {
  kind: string;
  name: string;
  summary: string;
  links: Project['links'];
  note?: string | undefined;
}

function SmallCard({ kind, name, summary, links, note }: SmallCardProps) {
  return (
    <article className="flex h-full min-w-0 flex-col gap-2 bg-panel p-6 cut-16">
      <p className="text-[13px] text-muted">
        {kind}
        {/* A venue is a name; it stays hidden until its placeholder is filled. */}
        {note && !isPlaceholder(note) && ` · ${note}`}
      </p>
      <h3 className="font-display text-[21px] leading-snug font-semibold text-balance">{name}</h3>
      <p className="text-[15px] text-soft">{summary}</p>
      {links.length > 0 && (
        <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-1 font-mono text-[13px]">
          {links.map((link) => (
            <li key={link.href}>
              <SmartLink href={link.href} className="inline-flex min-h-8 items-center">
                {link.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
