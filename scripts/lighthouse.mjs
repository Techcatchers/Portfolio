/**
 * The Lighthouse gate. Serves the static export, audits the home page with the mobile
 * and desktop presets, saves HTML and JSON reports to reports/lighthouse/, and fails if
 * any category scores below LH_MIN_SCORE (default 100).
 *
 * Each preset runs LH_RUNS times (default 3) and Lighthouse's own median run is scored,
 * the standard Lighthouse CI practice on shared runners, where one noisy run can cost
 * points. The bar stays at 100.
 *
 * Before those, each preset has one warm-up run, shown but never scored. On a CI runner
 * the first run after start-up measures the runner warming up (Chrome, this server), not
 * the page: Lighthouse clears the browser cache before every run anyway. Over 20 CI runs
 * (2026-11-28 to 2026-12-21) the first mobile run scored 74 to 96 and the next two 99 or
 * 100, so the median was really the worse of two runs and one 99 failed the build.
 *
 *   npm run build && npm run lighthouse
 */
import { mkdir, writeFile } from 'node:fs/promises';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { computeMedianRun } from 'lighthouse/core/lib/median-run.js';
import { startServer } from './serve.mjs';

const MIN_SCORE = Number(process.env.LH_MIN_SCORE ?? 100);
const RUNS = Number(process.env.LH_RUNS ?? 3);
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
// The home page is the site; a 404 page fails Lighthouse's HTTP-status SEO audit by design.
const PAGES = ['/'];
const PRESETS = { mobile: undefined, desktop: desktopConfig };
// Every category, including Agentic Browsing (new in Lighthouse 13).
const GATED = ['performance', 'accessibility', 'best-practices', 'seo', 'agentic-browsing'];
const OUT_DIR = 'reports/lighthouse';

const server = await startServer(0);
const { port } = server.address();
const chrome = await chromeLauncher.launch({
  chromeFlags: ['--headless=new', '--no-first-run', '--disable-gpu'],
});

const failures = [];
const rows = [];
try {
  await mkdir(OUT_DIR, { recursive: true });
  for (const page of PAGES) {
    for (const [preset, config] of Object.entries(PRESETS)) {
      const url = `http://localhost:${port}${BASE}${page}`;
      const warmUp = await runLighthouse(url, config);
      const runs = [];
      for (let run = 0; run < RUNS; run += 1) {
        runs.push(await runLighthouse(url, config));
      }
      const median = computeMedianRun(runs.map((run) => run.lhr));
      const chosen = runs.find((run) => run.lhr === median) ?? runs[0];
      const name = `home-${preset}`;
      const [html, json] = chosen.report;
      await writeFile(`${OUT_DIR}/${name}.html`, html);
      await writeFile(`${OUT_DIR}/${name}.json`, json);

      const performance = runs.map(performanceOf);
      const scores = Object.fromEntries(
        Object.entries(median.categories).map(([id, category]) => [
          id,
          Math.round((category.score ?? 0) * 100),
        ]),
      );
      rows.push({
        page,
        preset,
        'warm-up': performanceOf(warmUp),
        runs: performance.join(' / '),
        ...scores,
      });
      for (const id of GATED) {
        if ((scores[id] ?? 0) < MIN_SCORE) {
          const audits = median.categories[id].auditRefs
            .map((ref) => median.audits[ref.id])
            .filter((audit) => audit.score !== null && audit.score < 1 && isScored(audit))
            .map((audit) => audit.id);
          failures.push(
            `${page} ${preset} ${id} ${scores[id]}: ${audits.join(', ') || 'see report'}`,
          );
        }
      }
    }
  }
} finally {
  await chrome.kill();
  server.close();
}

async function runLighthouse(url, config) {
  const result = await lighthouse(
    url,
    { port: chrome.port, output: ['html', 'json'], logLevel: 'error' },
    config,
  );
  if (!result) throw new Error(`Lighthouse returned nothing for ${url}`);
  return result;
}

function performanceOf(run) {
  return Math.round((run.lhr.categories.performance.score ?? 0) * 100);
}

function isScored(audit) {
  return audit.scoreDisplayMode !== 'informative' && audit.scoreDisplayMode !== 'notApplicable';
}

console.table(rows);
console.log(`Reports (median of ${String(RUNS)} runs, after a warm-up run): ${OUT_DIR}/`);
if (failures.length > 0) {
  console.error(`\nBelow ${MIN_SCORE}:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`All gated categories scored ${MIN_SCORE} or more.`);
