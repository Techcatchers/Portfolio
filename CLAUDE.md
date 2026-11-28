# CLAUDE.md

The brief for AI agents working in this repository. People can read it too: it is how this project is run.

## What this is

Rishabh Agrawal's portfolio: a statically exported Next.js site, served by GitHub Pages at `https://techcatchers.github.io/Portfolio/` (base path `/Portfolio`). A gamified theme is in design; the plain view in `src/app/page.tsx` is the base layer every theme sits on, and it must keep working with JavaScript off.

## Commands

| Command                | What it does                                                         |
| ---------------------- | -------------------------------------------------------------------- |
| `npm run dev`          | Local dev server                                                     |
| `npm run verify`       | Lint, types, format, spelling, unit tests with coverage, content     |
| `npm run build`        | Static export to `out/`                                              |
| `npm run test:e2e`     | Playwright on desktop and Pixel 7, with axe accessibility scans      |
| `npm run lighthouse`   | Lighthouse on every page, mobile and desktop; fails below 100        |
| `npm run verify:full`  | All of the above, in order                                           |
| `npm run check:launch` | Fails while any `[PLACEHOLDER]` remains (the deploy runs this first) |

**Done means `npm run verify:full` passes.** Report its real output, and say plainly when something fails or was skipped.

## How the code is organised

- `content/*.json`: all copy and links. Edit content here, never in components.
- `src/content/schema.ts`: Zod schemas. Content is validated at import, so a mistake fails the build and the tests.
- `src/lib/`: pure functions (dates, placeholders, structured data), each with a test beside it.
- `src/components/`: server components. `SmartLink` is the only way to render a content link.
- `scripts/`: the content check, the static server (mirrors GitHub Pages) and the Lighthouse gate.
- `legacy/`: the old site, kept until launch. Don't edit it.

## Rules

Content (each rule is also a test in `src/content/content.test.ts`):

- No headcount-reduction figures anywhere.
- Never name clients of past employers. Employers are named.
- No phone number. Email only.
- No em dashes or en dashes in copy.
- Credit co-written work as co-written.
- The CV link stays `https://bit.ly/rishabh-cv-may19`. The owner updates that Google Drive file in place.
- A link we don't have yet is a `[PLACEHOLDER_KEY]`, added to `LAUNCH-CHECKLIST.md`. Never invent a URL.

Code:

- Never lower a threshold (coverage, Lighthouse, `--max-warnings=0`) or disable a lint rule to get a change through. Fix the cause, or ask.
- Pin every dependency to an exact version, and use the latest stable release (the owner's call, 2026-11-28). Hold one back only when a peer dependency blocks it, and list it here:
  - `typescript` 6.0.x, not 7: typescript-eslint supports TypeScript below 6.1.
  - `eslint` 9.x, not 10: eslint-config-next's bundled react, import and jsx-a11y plugins support ESLint up to 9.
  - `@types/node` 24.x, not 26: it matches the Node 24 runtime (`.nvmrc`).
- Check `npm outdated` before starting new work; it should list only the holds above.
- New logic gets a unit test; new UI gets an e2e or axe check when it changes what people see.
- Animate only `transform` and `opacity`, and honour `prefers-reduced-motion`.
- The portfolio has its own design system: theme A, **Career Mode** (the owner's pick, design canvas `https://claude.ai/artifact/NXT93UAEqtDWNU8HtmzsYR`). Don't reuse Vaultie Trades' look, with one exception: inside the Vaultie Trades card, the trailer player and the Google Play button are copies of the Vaultie invite page's own (`relay/src/index.js` in the game repo). That means the poster with the gold raised play button and nothing else, YouTube's IFrame API on `youtube-nocookie.com` playing on the page, the poster returning on pause or end, and Google's official badge, unchanged, at least 28px tall with a quarter of its height clear around it.
- The paper leads: the Research section comes straight after the hero (the owner's highlight, 2026-11-28). Its venue shows only once its placeholder is filled.
- Every article carries the date its publisher shows (page metadata or RSS), never a guess, listed newest first.
- The quest log never makes people scroll back and forth: a rail of tabs (arrow keys, Home and End), one card at a time, and Previous and Next buttons that swap the card in place.
- One wording, no Plain view or skins (the owner removed both, 2026-11-28). Every quest stays in the HTML, so the page reads fully with JavaScript off.
- The quest rail always shows half of the next tab below 1024px (2.5 tabs on phones, 4.5 on tablets), so it reads as something to swipe; from 1024px all seven fit. An e2e test checks this at six widths.

Git:

- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `ci:`), enforced by commitlint.
- Work on a branch. Commit or push only when the owner asks.
- Hooks: pre-commit lints, formats and tests staged files and type-checks; pre-push runs `npm run verify`. Don't bypass them with `--no-verify`.
