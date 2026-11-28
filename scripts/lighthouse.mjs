/**
 * The Lighthouse gate. Serves the static export, audits every page with the mobile
 * and desktop presets, saves HTML and JSON reports to reports/lighthouse/, and fails
 * if any category scores below LH_MIN_SCORE (default 100).
 *
 *   npm run build && npm run lighthouse
 */
import { mkdir, writeFile } from 'node:fs/promises';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { startServer } from './serve.mjs';

const MIN_SCORE = Number(process.env.LH_MIN_SCORE ?? 100);
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Portfolio';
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
      const result = await lighthouse(
        url,
        { port: chrome.port, output: ['html', 'json'], logLevel: 'error' },
        config,
      );
      if (!result) throw new Error(`Lighthouse returned nothing for ${url}`);
      const name = `home-${preset}`;
      const [html, json] = result.report;
      await writeFile(`${OUT_DIR}/${name}.html`, html);
      await writeFile(`${OUT_DIR}/${name}.json`, json);

      const scores = Object.fromEntries(
        Object.entries(result.lhr.categories).map(([id, category]) => [
          id,
          Math.round((category.score ?? 0) * 100),
        ]),
      );
      rows.push({ page, preset, ...scores });
      for (const id of GATED) {
        if ((scores[id] ?? 0) < MIN_SCORE) {
          const audits = result.lhr.categories[id].auditRefs
            .map((ref) => result.lhr.audits[ref.id])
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

function isScored(audit) {
  return audit.scoreDisplayMode !== 'informative' && audit.scoreDisplayMode !== 'notApplicable';
}

console.table(rows);
console.log(`Reports: ${OUT_DIR}/`);
if (failures.length > 0) {
  console.error(`\nBelow ${MIN_SCORE}:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`All gated categories scored ${MIN_SCORE} or more.`);
