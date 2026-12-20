import { z } from 'zod';
import { isPlaceholder } from '@/lib/placeholders';

const nonEmpty = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase-hyphen id');
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');
const isoDate = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'Use YYYY-MM-DD');

/** A real http(s) URL, or a placeholder such as `[ARXIV_URL]` that blocks launch. */
export const hrefSchema = z.union([
  z.url({ protocol: /^https?$/ }),
  z.string().refine(isPlaceholder, 'Not a URL or a [PLACEHOLDER]'),
]);

export const linkSchema = z.object({ label: nonEmpty, href: hrefSchema });

export const profileSchema = z.object({
  name: nonEmpty,
  title: nonEmpty,
  titleSuffix: nonEmpty,
  location: nonEmpty,
  availability: nonEmpty,
  headline: nonEmpty.max(80),
  /** `{years}` is filled from careerStart in the visitor's browser, so it never goes stale. */
  summary: nonEmpty
    .max(200)
    .refine((text) => text.includes('{years}'), 'Write the years as {years}, never a number'),
  careerStart: yearMonth,
  email: z.email(),
  cvUrl: z.url({ protocol: /^https$/ }),
  socials: z.array(linkSchema).min(1),
  skills: z.array(z.object({ group: nonEmpty, items: z.array(nonEmpty).min(1) })).min(1),
  stats: z.array(z.object({ value: nonEmpty, label: nonEmpty })).length(3),
  trophies: z.array(nonEmpty).max(6),
  equipped: z.array(nonEmpty).min(3).max(8),
});

export const achievementsSchema = z
  .array(
    z.object({
      id: slug,
      rarity: z.enum(['legendary', 'epic', 'rare']),
      value: nonEmpty.max(16),
      text: nonEmpty.max(140),
      where: nonEmpty,
    }),
  )
  .refine((items) => items.filter((a) => a.rarity === 'legendary').length === 2, {
    message: 'The bento has exactly two wide legendary tiles',
  });

export const roleSchema = z.object({
  id: slug,
  role: nonEmpty,
  org: nonEmpty,
  orgNote: nonEmpty.optional(),
  start: yearMonth,
  end: yearMonth.nullable(),
  summary: nonEmpty,
  highlights: z.array(nonEmpty).min(1),
  stack: z.array(nonEmpty),
  links: z.array(linkSchema),
  /** How the role shows in Career Mode's quest rail. */
  quest: z.object({
    tab: nonEmpty.max(20),
    tabOrg: nonEmpty.max(20),
    xp: z.number().int().positive().max(500),
  }),
});

export const experienceSchema = z
  .array(roleSchema)
  .min(1)
  .superRefine((roles, ctx) => {
    const ids = new Set<string>();
    roles.forEach((role, index) => {
      if (ids.has(role.id)) {
        ctx.addIssue({ code: 'custom', message: `Duplicate id "${role.id}"`, path: [index, 'id'] });
      }
      ids.add(role.id);
      if (role.end !== null && role.end < role.start) {
        ctx.addIssue({ code: 'custom', message: 'Ends before it starts', path: [index, 'end'] });
      }
      const previous = roles[index - 1];
      if (previous && previous.start < role.start) {
        ctx.addIssue({
          code: 'custom',
          message: 'Roles must be listed newest first',
          path: [index, 'start'],
        });
      }
    });
  });

/** A site-relative asset path such as `/images/vaultie-trailer.jpg`, served under the base path. */
const assetPath = z
  .string()
  .regex(/^\/[a-z0-9/_.-]+\.(?:jpg|png|webp|avif)$/, 'Use /images/name.jpg');

export const videoSchema = z.object({
  youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/, 'Not a YouTube video id'),
  title: nonEmpty,
  duration: z.string().regex(/^\d{1,2}:\d{2}$/, 'Use m:ss'),
  poster: assetPath,
});

export const projectSchema = z.object({
  id: slug,
  name: nonEmpty,
  kind: nonEmpty,
  summary: nonEmpty,
  highlights: z.array(nonEmpty),
  stack: z.array(nonEmpty),
  credit: z.enum(['solo', 'team']).optional(),
  featured: z.boolean(),
  npmPackages: z.array(z.string().regex(/^@?[a-z0-9-]+(?:\/[a-z0-9-]+)?$/)).optional(),
  video: videoSchema.optional(),
  timeline: z
    .array(z.object({ when: nonEmpty, what: nonEmpty }))
    .min(2)
    .optional(),
  links: z.array(linkSchema),
});

export const projectsSchema = z
  .array(projectSchema)
  .min(1)
  .refine((projects) => projects.filter((p) => p.featured).length === 1, {
    message: 'Exactly one project must be featured',
  });

export const writingSchema = z.object({
  summary: nonEmpty,
  proof: linkSchema,
  articles: z
    .array(
      z.object({
        title: nonEmpty,
        publisher: nonEmpty,
        /** The date the publisher shows on the article, never a guess. */
        published: isoDate,
        summary: nonEmpty.max(120),
        href: hrefSchema,
      }),
    )
    .min(1)
    .refine(
      (articles) =>
        articles.every((a, i) => i === 0 || a.published <= (articles[i - 1]?.published ?? '')),
      { message: 'List articles newest first' },
    ),
});

/** Papers lead the page, straight after the hero. */
export const publicationsSchema = z
  .array(
    z.object({
      id: slug,
      title: nonEmpty,
      subtitle: nonEmpty.optional(),
      /** What a reader can rely on today, such as "Under review, 2026". */
      status: nonEmpty,
      /** The venue's name once accepted; hidden while it is a placeholder. */
      venue: nonEmpty.optional(),
      credit: z.enum(['solo', 'team']),
      /** Up to three headline numbers from the paper. */
      facts: z
        .array(z.object({ value: nonEmpty.max(8), label: nonEmpty.max(40) }))
        .max(3)
        .optional(),
      summary: nonEmpty.max(240),
      links: z.array(linkSchema),
    }),
  )
  .min(1);

export const archiveSchema = z.array(
  z.object({
    id: slug,
    name: nonEmpty,
    year: z.number().int().min(2010).max(2030),
    /** Shown instead of the year when a project spans years, such as "2017-18". */
    when: z
      .string()
      .regex(/^\d{4}(-\d{2})?$/)
      .optional(),
    summary: nonEmpty,
    stack: z.array(nonEmpty),
    links: z.array(linkSchema),
  }),
);

export type Link = z.infer<typeof linkSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Achievement = z.infer<typeof achievementsSchema>[number];
export type Role = z.infer<typeof roleSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Video = z.infer<typeof videoSchema>;
export type Writing = z.infer<typeof writingSchema>;
export type Publication = z.infer<typeof publicationsSchema>[number];
export type ArchiveItem = z.infer<typeof archiveSchema>[number];
