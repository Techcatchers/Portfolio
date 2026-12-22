/**
 * The Lighthouse gate. Serves the static export, audits the home page with the mobile
 * and desktop presets, saves HTML and JSON reports to reports/lighthouse/, and fails if
 * any category scores below LH_MIN_SCORE (default 100).
 *
 * Each preset runs LH_RUNS times (default 3) and each category scores its median across
 * those runs (lighthouse-scores.mjs), the standard practice on shared runners, where one
 * noisy run can cost points. The bar stays at 100. The saved report is a run that scored
 * the median performance.
 *
 * Before those, each preset has one warm-up run, shown but never scored. On a CI runner
 * the first run after start-up measures the runner warming up (Chrome, this server), not
 * the page: Lighthouse clears the browser cache before every run anyway. Over 20 CI runs
 * (2026-11-28 to 2026-12-21) the first mobile run scored 74 to 96 and the next two 99 or
 * 100: the cold run took one of the three places, so one 99 could fail the build.
 *
 * The slowdown is set to the machine: its rating is measured after the warm-up, and the
 * preset's CPU slowdown scaled to it (cpuSlowdown), so a slow runner and a fast one test
 * the same phone.
 *
 *   npm run build && npm run lighthouse
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { throttling } from 'lighthouse/core/config/constants.js';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { pageFunctions } from 'lighthouse/core/lib/page-functions.js';
import { cpuSlowdown, medianScores, middle, runAtMedian, scoreOf } from './lighthouse-scores.mjs';
import { startServer } from './serve.mjs';

const MIN_SCORE = Number(process.env.LH_MIN_SCORE ?? 100);
const RUNS = Number(process.env.LH_RUNS ?? 3);
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
// The home page is the site; a 404 page fails Lighthouse's HTTP-status SEO audit by design.
const PAGES = ['/'];
const PRESETS = {
  mobile: { config: undefined, throttling: throttling.mobileSlow4G },
  desktop: { config: desktopConfig, throttling: desktopConfig.settings.throttling },
};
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
    for (const [preset, { config, throttling: standard }] of Object.entries(PRESETS)) {
      const url = `http://localhost:${port}${BASE}${page}`;
      const warmUp = await runLighthouse(url, config, standard);
      const rating = await machineRating();
      const slowdown = cpuSlowdown(standard.cpuSlowdownMultiplier, rating);
      const calibrated = { ...standard, cpuSlowdownMultiplier: slowdown };
      const runs = [];
      for (let run = 0; run < RUNS; run += 1) {
        runs.push(await runLighthouse(url, config, calibrated));
      }
      const results = runs.map((run) => run.lhr);
      const scores = medianScores(results);
      const chosen = runs[results.indexOf(runAtMedian(results, 'performance', scores))] ?? runs[0];
      const name = `home-${preset}`;
      const [html, json] = chosen.report;
      await writeFile(`${OUT_DIR}/${name}.html`, html);
      await writeFile(`${OUT_DIR}/${name}.json`, json);

      rows.push({
        page,
        preset,
        machine: rating,
        slowdown,
        'warm-up': scoreOf(warmUp.lhr, 'performance'),
        runs: results.map((lhr) => scoreOf(lhr, 'performance')).join(' / '),
        ...scores,
      });
      for (const id of GATED) {
        if ((scores[id] ?? 0) < MIN_SCORE) {
          // The audits that cost points, from a run that scored the median.
          const lhr = runAtMedian(results, id, scores);
          const audits = lhr.categories[id].auditRefs
            .map((ref) => lhr.audits[ref.id])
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

/** The machine's speed as Lighthouse rates it (its benchmarkIndex): the median of five. */
async function machineRating() {
  const browser = await chromium.connectOverCDP(`http://localhost:${String(chrome.port)}`);
  try {
    const page = await browser.contexts()[0].newPage();
    const ratings = [];
    for (let i = 0; i < 5; i += 1) {
      ratings.push(await page.evaluate(pageFunctions.computeBenchmarkIndex));
    }
    await page.close();
    return Math.round(middle(ratings));
  } finally {
    await browser.close();
  }
}

async function runLighthouse(url, config, cpu) {
  const result = await lighthouse(
    url,
    { port: chrome.port, output: ['html', 'json'], logLevel: 'error', throttling: cpu },
    config,
  );
  if (!result) throw new Error(`Lighthouse returned nothing for ${url}`);
  return result;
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
