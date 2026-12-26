# CLAUDE.md

The brief for AI agents working in this repository. People can read it too: it is how this project is run.

## What this is

Rishabh Agrawal's portfolio: a statically exported Next.js site, served by GitHub Pages at `https://techcatchers.github.io/`: this repo is the owner's GitHub user site, so the site sits at the root, with no base path (the owner's call, 2026-12-21). Until then it lived at `/Portfolio/`; `public/Portfolio/index.html` forwards that address, section links included, so old links on the CV, LinkedIn and Google keep working. Never remove it. The design is H, **the Plain Table**, dealt as a hand (direction II): plain words on a card table under a lamp. It must keep working with JavaScript off.

## Commands

| Command                     | What it does                                                                      |
| --------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`               | Local dev server                                                                  |
| `npm run verify`            | Lint, types, format, spelling, unit tests with coverage, content                  |
| `npm run build`             | Static export to `out/`                                                           |
| `npm run check:html`        | Validates the built HTML: the standard, accessibility and document rules          |
| `npm run test:e2e`          | Playwright on desktop and Pixel 7, with axe accessibility scans                   |
| `npm run lighthouse`        | Lighthouse on every page, mobile and desktop; fails below 100                     |
| `npm run verify:full`       | All of the above, in order                                                        |
| `npm run images`            | Makes the WebP copies of the photos; run it after changing a photo                |
| `npm run check:launch`      | Fails while any `[PLACEHOLDER]` the page shows remains (the deploy runs it first) |
| `npm run check:attachments` | Fails on any tracked document or CV-named file the owner hasn't confirmed         |

**Done means `npm run verify:full` passes.** Report its real output, and say plainly when something fails or was skipped.

## How the code is organised

- `content/*.json`: all copy and links. Edit content here, never in components.
- `src/content/schema.ts`: Zod schemas. Content is validated at import, so a mistake fails the build and the tests.
- `src/lib/`: pure functions (dates, placeholders, structured data), each with a test beside it.
- `src/components/site/`: the page's sections, plain HTML from the build: never `'use client'`, whose script the build takes out. `src/components/` holds the shared pieces; `SmartLink` is the only way to render a content link.
- `src/client/`: everything the page does in the browser (the menu, the deck arrows, the seen counter, the years, the videos, the visit count), as plain TypeScript that finds its elements by `data-` attributes. `src/lib/site-script.ts` bundles it into the page, about 3 KB, and a test keeps it under 4 KB. Next.js only builds the page: `scripts/strip-framework.ts`, the last step of `npm run build`, takes its scripts (190 KB) out, which keeps Lighthouse at 100 on slow CI machines (2026-12-23). An element the script changes needs `suppressHydrationWarning`, as `npm run dev` still runs React.
- `src/app/icon-*.png/`, `src/app/apple-touch-icon.png/`: the site's icons, the header's card mark drawn at build time by `src/app/card-mark.tsx` from the same colours and font (sizes in `src/lib/icons.ts`). Never replace them with hand-made files.
- `src/app/og.png/route.tsx`: the link-preview image (LinkedIn, WhatsApp, X), drawn at build time from the content with the site's colours (`src/lib/brand.ts`, tested against `@theme`) and fonts, then made smaller by `src/lib/png.ts` (a palette only where no one could see it; the icons too). Never replace it with a hand-made image: it would go stale.
- `scripts/`: the content check, the attachment check, the WebP copies of the photos (`src/lib/images.ts` lists their widths), the static server (mirrors GitHub Pages) and the Lighthouse gate.
- `legacy/`: the old site, kept until launch. Don't edit it.

## Rules

Content (each rule is also a test in `src/content/content.test.ts`):

- No headcount-reduction figures anywhere.
- Never name clients of past employers. Employers are named.
- No phone number. Email only.
- No em dashes or en dashes in copy.
- Credit co-written work as co-written.
- No awards list (the owner's call, 2026-12-21): a contest shows as a badge on its Earlier projects card ("Chingu: 2nd best", "TCS Inframind 2018"), and coding-challenge stars stay off the site. Inframind 2018 was a semi-final: never call it a final or a win.
- A card's links run in one order: where to use or see the work first (store, package, demo, video, write-up), its Repository last.
- The CV link stays `https://bit.ly/rishabh-cv-may19`. The owner updates that Google Drive file in place.
- A link to another site opens in a new tab, so the portfolio stays open behind it (the owner's call, 2026-12-23): always through `SmartLink`, which also has screen readers say so. Links within the page, the email link and the videos, which play on the page, stay in this tab.
- A link we don't have yet is a `[PLACEHOLDER_KEY]`, added to `LAUNCH-CHECKLIST.md`. Never invent a URL.

Attachments (the owner's call, 2026-12-21):

- Files the owner shares in chat (the CV, other documents, photos) are for reading only. Never copy one into the repo, `public/` or a build, and never commit one, unless the owner confirms that file in chat.
- Each attachment has a public link, and the site uses the link (the CV is `https://bit.ly/rishabh-cv-may19`). If we don't have the link yet, use a `[PLACEHOLDER_KEY]` and ask.
- `npm run check:attachments` (pre-commit, `verify` and CI) fails on any tracked document or CV-named file. A file the owner confirms goes in `attachments-allowed.json`.

Code:

- Never lower a threshold (coverage, Lighthouse, `--max-warnings=0`) or disable a lint rule to get a change through. Fix the cause, or ask.
- The Lighthouse gate sets its CPU slowdown to the machine's own speed, in proportion both ways, so every run tests the same phone (the owner's call, 2026-12-22). The bar stays 100. Never tune `TYPICAL_RATING` to get a change through: it is the median of real CI machines.
- Pin every dependency to an exact version, and use the latest stable release (the owner's call, 2026-11-28). Hold one back only when a peer dependency blocks it, and list it here:
  - `typescript` 6.0.x, not 7: typescript-eslint supports TypeScript below 6.1.
  - `eslint` 9.x, not 10: eslint-config-next's bundled react, import and jsx-a11y plugins support ESLint up to 9.
    Each hold is also an `ignore` in `.github/dependabot.yml`, so Dependabot doesn't open pull requests that can't pass. Lift both together when the blocker supports the new major.
- Node is the latest LTS, 26 (the owner's call, 2026-12-21): `.nvmrc`, `engines` and `@types/node` move together. CI and the deploy read `.nvmrc`.
- Check `npm outdated` before starting new work; it should list only the holds above.
- New logic gets a unit test; new UI gets an e2e or axe check when it changes what people see.
- Animate only `transform` and `opacity`, and honour `prefers-reduced-motion`.
- The portfolio has its own design system: H, **the Plain Table** (the owner's pick, 2026-12-21; board H on the design canvas `https://claude.ai/artifact/NXT93UAEqtDWNU8HtmzsYR`), dealt as a hand since 2026-12-22 (direction II, "The dealt hand", on the canvas page "Less AI-looking"; the owner's pick, with every animation kept). Felt green lit by a lamp over the hero and fainter pools further down, falling off to a dark rim (`--color-night`), with a fine grain; white cards with playing-card faces; and one accent, lime `#c4f041`, which sits only on green, never on a white surface. Type: Big Shoulders for headings and card indices, Hanken Grotesk for text, and no mono or small uppercase-label look. Big Shoulders has long descenders, so headings keep a line height of at least 1.02 (the headline) or 1.05 (the rest); an e2e test checks at six widths that no heading's lines touch. Playing cards (`.pc`, `CardIndex`) carry a diamond in two corners, hidden from screen readers, and never a result (a card says its number once; a lone "0" in a corner reads as a score): the hero's photo card (with my initials; my name, title, place and how I work, which the intro above it doesn't repeat), the paper and the achievements, dealt as a hand and framed by rarity (lime, green, sage: decoration, never explained on the page), each linking to its role's card in Experience (`role` in `achievements.json`). Each number shows once in the hero and the paper: the hero card has no stats. Cards are rounded, every control is a pill or a circle. The header shows the card mark (a lime "RA" card over a white one) and the name, and never the CV link. GitHub is one tap away on every screen, but shown once at a time (the owner's call, 2026-12-21): the header's button is the only GitHub link at the top of the page (the menu adds one only below 360px, where the header hides its button), Projects links to all my code, and the footer has the logo. The footer opens with About me, my bio in short paragraphs in my words (its years filled in like the hero's), above the contact card. Tokens live in `@theme` in `globals.css`. Don't reuse Vaultie Trades' look, with one exception: inside the Vaultie Trades card, the trailer player and the Google Play button are copies of the Vaultie invite page's own (`relay/src/index.js` in the game repo). That means the poster with a play button and nothing else (the button is the site's lime, the owner's call, 2026-12-21), YouTube's IFrame API on `youtube-nocookie.com` playing on the page, the poster returning on pause or end, and Google's official badge, unchanged, at least 28px tall with a quarter of its height clear around it. Demos of my own on YouTube play on the page too, with the same player (`VideoFacade`) in the site's frame, not Vaultie's (the owner's call, 2026-12-21): a poster saved in `public/images` (never loaded from YouTube), and the demo isn't linked again on its card. An Earlier projects card without a demo shows a screenshot in the same frame (`Screenshot`), so every card opens with a picture of one size, and every project card has two points under its summary (the owner's call, 2026-12-21).
- The paper leads: the Research section comes straight after the hero (the owner's highlight, 2026-11-28). Until its arXiv link arrives, the paper's "Read on arXiv" button shows dashed and does nothing (`PENDING_AT_LAUNCH`, the owner's call, 2026-12-22), and the venue stays out of the content until the company decides it (the owner's call, 2026-12-21).
- Every article carries the date its publisher shows (page metadata or RSS), never a guess, listed newest first. Three show straight away (`featured` in `writing.json`, the "Top 30" one among them), and the rest open under "more articles", a plain `<details>` (the owner's call, 2026-12-22).
- A role's card leads with a result only when there is a real one: never a filler, such as a tool's name (the owner's call, 2026-12-22).
- Plain words, one wording, no Plain view or skins (the owner removed both, 2026-11-28). Every card stays in the HTML, so the page reads fully with JavaScript off.
- Decks (rows of cards that swipe sideways) always show part of the next card, so they read as something to swipe: Experience and Earlier projects at every width, More projects and the Achievements hand below 768px (from 768px a grid, and the hand lies on the table in rows). Arrow buttons move a deck one card at a time and turn inactive (`aria-disabled`, still focusable) at its ends; touch screens don't show them, as there the deck is swiped (the owner's call, 2026-12-21). Without JavaScript a deck lays out as a grid.
- Scroll effects are CSS scroll-driven animations (`animation-timeline`), never scroll listeners, inside `@supports` and `prefers-reduced-motion: no-preference`. Without them the page shows the finished state. Nothing inside a sideways deck animates on vertical scroll.
- Responsive from 320px to 1920px: no sideways scroll, no overlapping controls, a one-row header, the replay story's pinned stage fits under the header, and the footer's profile logos stay on one row (the owner's call, 2026-12-21), each at least 44px. An e2e test checks all of this at six widths.
- Search: `layout.tsx` carries the Google Search Console ownership tag (never remove it), `robots.txt` and `sitemap.xml` are at the host root where crawlers read them, the 192px icon is the one Google shows in its results, and the page publishes one JSON-LD graph (`siteJsonLd`): a `ProfilePage` about the `Person`, the `WebSite` (its name replaces "GitHub" above the address in Google's results), and a `VideoGame` for each project with `game` details. Dates in it come from the publisher (a video's `uploaded` is the upload time YouTube records, with its timezone), never a guess.
- Words for search engines go in tags, never on the page (the owner's call, 2026-12-27): `search` in `site.json` is the browser tab's title and the meta description, with the words people search beside my name ("portfolio", "Bangalore"). Never put hidden text on the page for search engines: Google treats it as spam. Shared links keep their own title (`og:title`).
- Analytics: Cloudflare Web Analytics (the owner's call, 2026-12-21; site `techcatchers.github.io` in the owner's Cloudflare account). It sets no cookies, so no consent banner. `src/lib/analytics.ts` adds Cloudflare's beacon only on the live host, after the page is interactive, so local runs, CI, Lighthouse and previews never count and never load it.
- Icons come from libraries, never drawn by hand: brand logos from `simple-icons`, LinkedIn and interface icons from Phosphor (`@phosphor-icons/react/dist/ssr`).

Git:

- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `ci:`), enforced by commitlint.
- Work on a branch. Commit or push only when the owner asks.
- Hooks: pre-commit lints, formats and tests staged files and type-checks; pre-push runs `npm run verify`. Don't bypass them with `--no-verify`.
