/**
 * Validates every content file and lists the placeholders still in it.
 *
 *   npm run check:content   fails on invalid content; lists placeholders
 *   npm run check:launch    also fails while any placeholder remains (the deploy gate)
 */
import { content } from '../src/content';
import { findPlaceholders } from '../src/lib/placeholders';

const launch = process.argv.includes('--launch');

// Importing `content` already parsed every file against its schema; a mistake throws above.
const hits = Object.entries(content).flatMap(([file, value]) =>
  findPlaceholders(value, `content/${file}.json`),
);

console.log('Content files: valid');

if (hits.length === 0) {
  console.log('Placeholders: none. Ready to launch.');
  process.exit(0);
}

console.log(`Placeholders: ${String(hits.length)} (see LAUNCH-CHECKLIST.md)`);
for (const hit of hits) {
  console.log(`  [${hit.key}]  ${hit.path}`);
}

if (launch) {
  console.error('\nLaunch blocked: fill every placeholder above before deploying.');
  process.exit(1);
}
