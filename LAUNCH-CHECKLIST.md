# Portfolio launch checklist

Everything here must be settled **before the new portfolio goes live**. Each placeholder key below appears on the design boards (and later in the content files) exactly as written, in square brackets, so a search for `[` + key finds every spot.

The launch gate, `npm run check:launch`, fails while any placeholder key the page would show is still in `content/`, and the deploy workflow runs it first. `[ARXIV_URL]` doesn't block it: until it's filled, the paper's arXiv button shows dashed and does nothing (`PENDING_AT_LAUNCH`, the owner's call, 2026-12-22; it was hidden from 2026-12-21).

## Placeholders (links we don't have yet)

| Key                         | Where it shows                        | What's needed                                                                                                                           | Status                                                                                       |
| --------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `[ARXIV_URL]`               | Research, after the hero              | arXiv (or publisher) link for _A Deterministic Replay Engine for LLM-Generated Web Tests: Zero Regression at Automated-Test Speed_      | Waiting: arXiv link due late December; the button shows dashed until then                    |
| ~~`[PAPER_VENUE]`~~         | Research, beside the status           | Removed 2026-12-21: unknown until the company decides. Add `venue` to the paper in `content/publications.json` then                     | Removed                                                                                      |
| `[PAPER_PDF_URL]`           | Research, optional                    | Preprint PDF, if you post one before acceptance                                                                                         | Optional                                                                                     |
| ~~`[VAULTIE_TRAILER_URL]`~~ | Vaultie Trades card                   | Filled 2026-11-28, moved to the owner's own channel 2026-12-23: `https://youtu.be/-lkOjXBaiF8`, played through a facade (`VideoFacade`) | Done                                                                                         |
| `[VAULTIE_APP_STORE_URL]`   | Vaultie Trades card                   | App Store link once the iPhone version is live; hidden until then                                                                       | Later                                                                                        |
| `[VAULTIE_SITE_URL]`        | Vaultie Trades card, optional         | The invite/landing page, if you want it linked instead of Play                                                                          | Optional                                                                                     |
| `[GFG_PROFILE_URL]`         | Writing card                          | GeeksforGeeks author page (the Bitly article is linked; the mean, median and mode one was dropped)                                      | Needed                                                                                       |
| `[DIETPIXELS_SHOPIFY_URL]`  | Dietpixels SDKs card, optional        | The Shopify app or plugin (named on the resume; not found under the `@mobimedia` npm scope)                                             | Optional                                                                                     |
| `[DIETPIXELS_WP_URL]`       | Dietpixels SDKs card, optional        | The WordPress plugin (same)                                                                                                             | Optional                                                                                     |
| `[DIETPIXELS_SITE_URL]`     | Dietpixels experience entry, optional | The public product site, if it is still live                                                                                            | Optional                                                                                     |
| `[CUSTOM_DOMAIN]`           | Site config                           | Only if you move off `techcatchers.github.io`                                                                                           | Not now: the site moved to the root of `techcatchers.github.io` instead (decided 2026-12-21) |
| ~~`[ANALYTICS_ID]`~~        | Site config                           | Filled 2026-12-21: Cloudflare Web Analytics for `techcatchers.github.io`, token in `src/lib/analytics.ts`, live site only               | Done                                                                                         |

## Links confirmed working (checked 2026-11-28)

- CV: `http://bit.ly/rishabh-cv-may19` resolves to the Google Drive file. **Stays as is**, since you update that Drive file in place.
- Vaultie Trades on Google Play: `https://play.google.com/store/apps/details?id=com.b2business.game` (early access, public).
- GitHub: `https://github.com/techcatchers`
- LinkedIn: `https://www.linkedin.com/in/rishabh-agrawal-48511967/`
- HackerRank: `https://www.hackerrank.com/profile/rishabha_1999`
- PyLyrics Extractor on PyPI: `https://pypi.org/project/lyrics-extractor/`
- GitHub Finder demo: `https://techcatchers.github.io/GitHub-Finder/`
- Chingu showcase (2nd best project): `https://m.youtube.com/watch?v=mo9mFvHciMU&t=17m45s`
- Doodle Live repo: `https://github.com/chingu-voyages/v8-bears-team-05`
- Geeksters Slack bot repo: `https://github.com/Techcatchers/Geeksters-Slack-Chatbot`
- HackerNoon's "30 Most Read Tech Stories of Q1, 2019" (Natasha Nel, 2019-03-20): `https://hackernoon.com/30-most-read-tech-stories-of-q1-2019-6e84e945eab2`. It lists _Are your Python programs running slow? Here's how you can make them 7x faster_ by Rishabh Agrawal, under Python (found 2026-12-21). The list isn't numbered.
- Dietpixels SDKs (public npm packages; Dietpixels was formerly called MobiMedia):
  - `https://www.npmjs.com/package/@mobimedia/core`: image SDK, MIT, first published Dec 2023, all 27 commits by `RishabhAcodes`, 1,038 downloads in the year to 2026-11-27. Repo: `https://github.com/Mobiux-Labs/mobimedia-core`
  - `https://www.npmjs.com/package/@mobimedia/carousel-react`: BSD-3, all 28 commits by `RishabhAcodes`, 480 downloads
  - `https://www.npmjs.com/package/@mobimedia/carousel`: web component, BSD-3, **co-written** (`amal-mobiux` 48 commits, `RishabhAcodes` 36), 702 downloads. The site credits it as co-written.
  - [x] `RishabhAcodes` is your work GitHub account (confirmed 2026-11-28). Its profile only holds a fork of next.js, so the site links the three repos directly rather than the profile.
  - These three are the only packages under `@mobimedia` on npm (checked 2026-11-28). No other public Mobiux-Labs repo has commits from you.
  - [ ] Build step: fetch npm download counts (and GitHub stars) at build time from `api.npmjs.org`, so "2.2k downloads" never goes stale.

## Links to check by hand (blocked automated checks)

- Medium EBS guide (from the resume PDF): `https://mobiux-labs.medium.com/how-to-reduce-ebs-volume-size-the-easiest-way-working-2023-5ab803cb67eb` (returned 403 to a script; likely bot protection)
- Medium profile: `https://medium.com/@codedrishabh` (same)

## Links that are broken or need a decision

- **Doodle Live demo** `https://doodlelive.herokuapp.com/` returns 404 (Heroku's free tier ended). Use the YouTube demo `https://www.youtube.com/watch?v=1lMAnxmsgKw` instead, or redeploy.
- **Tales For Life** `https://www.talesforlife.com/` does not respond. Drop the link or the project.
- **Buddies** demo `http://bit.ly/chatwithbuddies` opens a WhatsApp chat with a phone number. If the bot is offline, link the YouTube demo `https://www.youtube.com/watch?v=iy4ubzKB9iE` instead and keep the number off the site.
- **`http://bit.ly/techcatchers`** (in the editable CV) now points to an old Blogspot blog. Decide whether it belongs anywhere.
- **Facebook** link on the current site: recommend dropping it for a senior engineering profile.

## Lighthouse: 100 in every category, mobile and desktop

**Gate:** the site does not go live until Lighthouse scores **100** for Performance, Accessibility, Best Practices, SEO and Agentic Browsing, on **both** the mobile and desktop presets, on every page.

- [x] Tool: Lighthouse CLI **13.6.0** (released 2026-10-27), pinned as an exact dev dependency.
- [x] `npm run lighthouse` (after `npm run build`) serves `out/` the way GitHub Pages does, audits every page with both presets, saves HTML and JSON reports to `reports/lighthouse/`, and fails below 100 (`scripts/lighthouse.mjs`).
- [x] CI (`.github/workflows/ci.yml`) runs it on every pull request and push. Deploy (`deploy.yml`) runs only after CI passes on `master`.

### Career Mode today (2026-11-28, Lighthouse 13.6.0, median of 3 runs)

| Page       | Preset  | Performance | Accessibility | Best Practices | SEO | Agentic Browsing |
| ---------- | ------- | ----------- | ------------- | -------------- | --- | ---------------- |
| `/`        | Mobile  | 100         | 100           | 100            | 100 | 100              |
| `/`        | Desktop | 100         | 100           | 100            | 100 | 100              |
| `/archive` | Mobile  | 100         | 100           | 100            | 100 | 100              |
| `/archive` | Desktop | 100         | 100           | 100            | 100 | 100              |

The gamified theme must keep these scores as it adds its game layer.

### Baseline: the current site (run 2026-11-28, Lighthouse 13.6.0)

| Preset  | Performance | Accessibility | Best Practices | SEO | Agentic Browsing |
| ------- | ----------- | ------------- | -------------- | --- | ---------------- |
| Mobile  | 92          | 77            | 73             | 91  | 50               |
| Desktop | 99          | 84            | 73             | 91  | 50               |

Mobile metrics: FCP 2.4 s, LCP 2.4 s, Speed Index 4.3 s, TBT 10 ms, CLS 0.

Failing audits today, all of which the rebuild must clear:

- **Performance:** render-blocking CSS (Bootstrap 3, Font Awesome and Google Fonts from CDNs), unused CSS and JS (jQuery, Bootstrap JS, particles.js), fonts without `font-display`, images without width and height, oversized images, long network dependency chain.
- **Accessibility:** icon-only links and buttons with no accessible name, YouTube iframes with no `title`, headings out of order.
- **Best Practices:** third-party cookies and console errors from the YouTube embeds, browser inspector issues.
- **SEO:** no meta description.
- **Agentic Browsing:** the accessibility-tree audit fails (same causes as the accessibility names above).

### Next.js build tasks for a perfect score

- [x] Static export: `output: 'export'`, `trailingSlash: true` for GitHub Pages. Served at the root of `techcatchers.github.io` since 2026-12-21 (the repo was renamed from `Portfolio`), with `/Portfolio/` forwarding there.
- [x] Icons (2026-12-21): the card mark at 16, 32, 192 (Google) and 180px (iPhone home screen), drawn at build time; the old generic favicon is gone.
- [ ] Images: a build script makes AVIF and WebP at the needed widths with `sharp`; every `<img>` has width, height and `sizes`; the hero image is preloaded with `fetchpriority="high"`; everything below the fold loads lazily.
- [x] Fonts: `next/font` only (self-hosted, subset, `display: swap`); no Google Fonts `<link>`. Geist for now; the chosen theme sets its own.
- [ ] CSS: Tailwind v4 with only the classes used; no Bootstrap, no Font Awesome CDN (done). Icons as inline SVG components from one library (with the theme).
- [x] JavaScript: the page is static HTML; the game layer (visitor XP, the quest rail, the live career level, the trailer) runs as small client islands. Every quest stays in the HTML, so the page reads fully with JavaScript off (e2e-tested).
- [x] Content is server-rendered, so crawlers, screen readers and AI agents read everything without running the game. An e2e test checks every section with JavaScript off.
- [x] Video: no YouTube iframe on load. The Vaultie trailer is a facade (our poster and a play button, as on the Vaultie invite page); a click loads `youtube-nocookie.com`, and without JavaScript the link opens YouTube. An e2e test checks that no YouTube request happens before play. The Doodle Live, Buddies and Geeksters (TCS Inframind 2018) videos (my own uploads) play the same way on their Earlier projects cards, with posters saved in `public/images`: the Buddies YouTube thumbnail, for Doodle Live a 1080p frame from 4:42 in its video (both windows in sync), and for Geeksters a frame of me from 22:29 in the video, cropped to half body from the bottom left beside the robot and brightened (the owner's pick of his own part, 2026-12-21; the same image is the video's YouTube thumbnail). Dr. Assist shows a screenshot in the same frame instead: the old site's, without the Excel and Windows bars, the footer's name and version, or my personal email (GitHub Finder and Tales For Life were dropped, the owner's call, 2026-12-21). The Chingu showcase (Chingu's video) stays a link.
- [x] Metadata API: title template, description, canonical, `metadataBase`, Open Graph and Twitter, theme colour.
- [x] Link-preview image: `out/og.png` (1200×630, under 300 KiB for WhatsApp), drawn at build time from the content by `src/app/og.png/route.tsx`; its URL carries a content hash so platforms refetch it when it changes. After launch, check it once in LinkedIn's Post Inspector and on X.
- [ ] Web app `manifest` (optional).
- [x] Search Console for the root address `https://techcatchers.github.io/` (2026-12-21): verified automatically by the same tag, root `sitemap.xml` submitted, indexing requested for `/` and the old `/Portfolio/`. The Rich Results Test on the root finds a valid Profile page and Video. The old `/Portfolio/sitemap.xml` entry stays listed and is harmless.
- [ ] Bing Webmaster Tools (also feeds DuckDuckGo, Yahoo and ChatGPT search): import the site from Search Console.
- [x] `robots.ts` and `sitemap.ts`, both written into the static export.
- [x] JSON-LD (done, tested, 2026-12-21): one graph of a `ProfilePage` whose main entity is the `Person`, and a `VideoGame` for Vaultie Trades with its trailer. Still to do: `ScholarlyArticle` for the paper once `[ARXIV_URL]` exists.
- [x] Google Search Console (2026-12-21): URL-prefix property for `https://techcatchers.github.io/Portfolio/` on the owner's personal Google account, verified by the meta tag in `layout.tsx` (keep it). `sitemap.xml` submitted and indexing requested the same day. Google never reads `/Portfolio/robots.txt` (robots files live at the host root), so Search Console is how it finds the sitemap. Google's Rich Results Test finds a valid Profile page and a valid Video.
- [x] Accessibility: axe (WCAG 2.2 AA) passes on desktop and mobile; one `h1`, ordered headings, a skip link, visible focus, keyboard tabs for the quest rail, and every text colour at AA or better on its surface (lowest 4.5:1, disabled buttons only).
- [x] Best practices: HTTPS-only assets, no console errors, no inline event handlers. The CV link moved to `https://bit.ly/...` (same link, over HTTPS).
- [ ] Hosting check: GitHub Pages sets a 10-minute cache and you can't change its headers. Lighthouse reports this as an insight. If it ever blocks a 100, Cloudflare Pages (free) lets us set long-lived cache headers.

## Cutover (in this order)

Today `master` serves the old site straight from the repo root (Pages source: "Deploy from a branch"). The rebuild lives on `feat/nextjs-rebuild`, with the old site moved to `legacy/`.

1. [x] Every placeholder the page shows filled, so `npm run check:launch` passes (the paper's arXiv button shows dashed until filled; the venue is left out).
2. [x] `npm run verify:full` passes, and CI is green on the pull request.
3. [ ] Settings > Pages > Source switched to **GitHub Actions**. Do this right before merging: if the branch merges while Pages still serves the repo root, the live site shows no `index.html`.
4. [ ] Merge the pull request. The Deploy workflow builds and publishes `out/`.
5. [ ] Check the live site, then delete `legacy/` in a follow-up commit.

## Approvals before launch

- [x] **Decided 2026-11-28: no headcount-reduction figures anywhere on the site.** The "20 → 3-4 QA people" result is not shown; AuxoAI work leads with verdict accuracy (>90% over 10,000+ runs), the replay engine and OpenTelemetry tracing.
- [x] **Decided 2026-11-28: clients stay unnamed** ("two print e-commerce platforms", "leading Indian hospitals", no client results tied to a name). Employers (AuxoAI, Mave Health, Mobiux Labs) are named, as on LinkedIn.
- [ ] AuxoAI: OK to link the paper (or wait until it is accepted).
- [ ] Trailer music: the written StreamBeats licence for "Bring Me Chaos" (commercial and app-promo use) was still open on 2026-11-09. Embedding the trailer here is another public use, so confirm it covers this, or get it, before launch.
- [ ] No screenshots, code, architecture diagrams or logos of employer or client systems anywhere on the site.

## Content to confirm

- [ ] Headline title: "Senior Backend & Applied AI Engineer · Full-Stack" (from the resume PDF).
- [ ] Phone number stays **off** the site (email only).
- [x] Archive (decided 2026-11-28): 2017-2019 projects are the **Old saves** section at the bottom of the home page ("Earlier work" in Plain view), one line each with working links only. The separate `/archive` page was dropped so the content lives in one place.
- [ ] Paper (moved to the top, 2026-11-28): the summary uses only the resume's claims. Swap in the abstract's first lines if you prefer, and confirm whether to list co-authors.
- [x] Writing (2026-11-28): the mean, median and mode article was dropped ("looks too naive"). Every other article shows the date its publisher gives (HackerNoon and GeeksforGeeks page data, Medium's RSS feeds), newest first.
- [x] TCS Inframind 2018: the Geeksters Slack bot in Old saves, dated 2018, with its repo and the HackerNoon write-up; the Slackbot article in Writing names the contest. Spelled "Inframind", as on the editable CV.
- [x] December CV (2026-12-21): AuxoAI, Dietpixels (now to Jun 2025), the ₹4M saving, the paper's numbers and the new skills are in. The QA-team figure stays off the site. The paper is marked solo author (owner, 2026-12-21).
- [x] Supreme Lead (Techcatchers/Supreme-Lead, PyPI `supreme-lead`) is a project card. The benchmark numbers come from its README's six-session study, dated 7 Dec 2026.
- [ ] Lyrics extractor: the CV says 20+ forks, GitHub showed 19 on 2026-12-21, so the site gives stars only (60+). Add forks back once GitHub agrees.
- [ ] The two CVs disagree in places (for example "Published a paper (currently in-review)" in the editable CV). The site follows the resume PDF wording.
