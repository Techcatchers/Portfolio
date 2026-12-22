/**
 * Validates every content file and lists the placeholders still in it.
 *
 *   npm run check:content   fails on invalid content; lists placeholders
 *   npm run check:launch    also fails while any placeholder remains that the owner hasn't
 *                           chosen to go live with (the deploy gate)
 */
import { content } from '../src/content';
import { findPlaceholders, launchBlockers } from '../src/lib/placeholders';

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
const blockers = launchBlockers(hits);
for (const hit of hits) {
  const note = blockers.includes(hit) ? '' : '  (shown as pending until filled)';
  console.log(`  [${hit.key}]  ${hit.path}${note}`);
}

if (launch && blockers.length > 0) {
  console.error('\nLaunch blocked: fill every placeholder above not marked as pending.');
  process.exit(1);
}
if (launch) console.log('Ready to launch: each one above shows as pending until it is filled.');
