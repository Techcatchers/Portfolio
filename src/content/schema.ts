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
  location: nonEmpty,
  availability: nonEmpty,
  headline: nonEmpty.max(80),
  /**
   * The line under the hero's headline. `{years}` is filled from careerStart in the
   * visitor's browser, so it never goes stale.
   */
  lede: nonEmpty
    .max(200)
    .refine((text) => text.includes('{years}'), 'Write the years as {years}, never a number'),
  careerStart: yearMonth,
  email: z.email(),
  cvUrl: z.url({ protocol: /^https$/ }),
  socials: z.array(linkSchema).min(1),
  skills: z.array(z.object({ group: nonEmpty, items: z.array(nonEmpty).min(1) })).min(1),
  /** The three numbers on the link-preview image's card. Short labels: the card is narrow. */
  stats: z.array(z.object({ value: nonEmpty.max(8), label: nonEmpty.max(24) })).length(3),
});

export const achievementsSchema = z
  .array(
    z.object({
      id: slug,
      rarity: z.enum(['legendary', 'epic', 'rare']),
      value: nonEmpty.max(16),
      text: nonEmpty.max(140),
      where: nonEmpty,
      /** The Experience role it came from (its id): the card's "where" links to it. */
      role: slug,
    }),
  )
  .refine((items) => items.filter((a) => a.rarity === 'legendary').length === 2, {
    message: 'Exactly two achievements lead (legendary)',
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
  /**
   * The role's card in the Experience deck: up to three short points, under one result
   * when there is a real one (never a filler, such as a tool's name).
   */
  card: z
    .object({
      stat: nonEmpty.max(8).optional(),
      statLabel: nonEmpty.max(40).optional(),
      points: z.array(nonEmpty.max(100)).min(1).max(3),
    })
    .refine((card) => (card.stat === undefined) === (card.statLabel === undefined), {
      message: 'A stat and its label come together',
      path: ['stat'],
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
  /** When YouTube records the upload, with its timezone, for the structured data. Never a guess. */
  uploaded: z
    .string()
    .regex(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/,
      'Use YYYY-MM-DDThh:mm:ss+00:00',
    )
    .optional(),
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
  /** A game: described to search engines as a schema.org VideoGame. */
  game: z
    .object({
      genre: nonEmpty,
      playModes: z.array(z.enum(['SinglePlayer', 'MultiPlayer', 'CoOp'])).min(1),
    })
    .optional(),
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

/** The sites the articles are on, each shown by its logo. */
export const PLATFORMS = ['medium', 'hackernoon', 'geeksforgeeks'] as const;

export const writingSchema = z.object({
  /** The numbers above the list, each with its proof link once we have one. */
  stats: z
    .array(
      z.object({
        value: nonEmpty.max(8),
        label: nonEmpty.max(48),
        link: linkSchema.optional(),
      }),
    )
    .min(1)
    .max(3),
  articles: z
    .array(
      z.object({
        title: nonEmpty,
        publisher: nonEmpty,
        platform: z.enum(PLATFORMS),
        /** The date the publisher shows on the article, never a guess. */
        published: isoDate,
        summary: nonEmpty.max(120),
        href: hrefSchema,
        /** Shown straight away; the others wait under "more articles". */
        featured: z.boolean().default(false),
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
      /** The venue's name, added once the company decides where it goes (left out for now). */
      venue: nonEmpty.optional(),
      credit: z.enum(['solo', 'team']),
      /** Up to three headline numbers from the paper. */
      facts: z
        .array(z.object({ value: nonEmpty.max(8), label: nonEmpty.max(40) }))
        .max(3)
        .optional(),
      summary: nonEmpty.max(240),
      /** The three steps of the scroll story under the paper. */
      howItWorks: z
        .array(z.object({ title: nonEmpty.max(48), text: nonEmpty.max(100) }))
        .length(3)
        .optional(),
      links: z.array(linkSchema),
    }),
  )
  .min(1);

export const archiveSchema = z.array(
  z
    .object({
      id: slug,
      name: nonEmpty,
      year: z.number().int().min(2010).max(2030),
      /** Shown instead of the year when a project spans years, such as "2017-18". */
      when: z
        .string()
        .regex(/^\d{4}(-\d{2})?$/)
        .optional(),
      /** A contest result or award, shown as a chip on the card. */
      badge: nonEmpty.max(24).optional(),
      summary: nonEmpty,
      /** Two points under the summary, as on the other project cards. */
      highlights: z.array(nonEmpty.max(110)).length(2),
      stack: z.array(nonEmpty),
      /** A demo that plays on the card; its link isn't listed again. */
      video: videoSchema.optional(),
      /** A still of the work, for a card without a demo, in the same frame. */
      screenshot: z.object({ src: assetPath, alt: nonEmpty }).optional(),
      links: z.array(linkSchema),
    })
    .refine((item) => !(item.video && item.screenshot), {
      message: 'A card shows a demo or a screenshot, not both',
      path: ['screenshot'],
    }),
);

/** Section intros and the contact pitch: copy that belongs to the page, not to one item. */
export const siteSchema = z.object({
  /**
   * What search results show and match, never the page itself: the browser tab's title and
   * the meta description. They say the words people search with my name that the page
   * doesn't, such as "portfolio" and "Bangalore" (the page says Bengaluru).
   */
  search: z.object({
    title: nonEmpty.max(70),
    description: nonEmpty
      .max(180)
      .refine((text) => text.includes('{years}'), 'Write the years as {years}, never a number'),
  }),
  research: nonEmpty.max(120),
  achievements: nonEmpty.max(120),
  experience: nonEmpty.max(80),
  earlier: nonEmpty.max(120),
  skills: nonEmpty.max(80),
  /**
   * My bio in my own words, above the contact card: a short paragraph each, read in
   * order. `{years}` stands for my years in the industry, filled in like the hero's.
   */
  about: z.array(nonEmpty.max(240)).min(1).max(4),
  contact: z.object({ heading: nonEmpty.max(40), text: nonEmpty.max(120) }),
});

export type Link = z.infer<typeof linkSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Achievement = z.infer<typeof achievementsSchema>[number];
export type Role = z.infer<typeof roleSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Video = z.infer<typeof videoSchema>;
export type Writing = z.infer<typeof writingSchema>;
export type Platform = (typeof PLATFORMS)[number];
export type Publication = z.infer<typeof publicationsSchema>[number];
export type ArchiveItem = z.infer<typeof archiveSchema>[number];
export type Site = z.infer<typeof siteSchema>;
