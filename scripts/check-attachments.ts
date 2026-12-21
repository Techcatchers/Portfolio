/**
 * Keeps the owner's personal attachments (the CV, other documents) out of this public repo.
 *
 *   npm run check:attachments
 *
 * Checks every file git tracks or has staged, so the same check runs in the pre-commit
 * hook, in `npm run verify` and in CI. A document file, or a file named like a CV, fails it
 * unless attachments-allowed.json lists it, which happens only after the owner confirms
 * that file. The site links to each attachment's public copy instead.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { findPrivateAttachments } from '../src/lib/attachments';

const Allowed = z.object({ files: z.array(z.string()) });

const allowed = Allowed.parse(JSON.parse(readFileSync('attachments-allowed.json', 'utf8'))).files;
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const hits = findPrivateAttachments(files, allowed);

if (hits.length === 0) {
  console.log(`Attachments: none in ${String(files.length)} files.`);
  process.exit(0);
}

console.error('Attachments: these look like personal files and must not be committed:');
for (const hit of hits) {
  console.error(`  ${hit.path}  (${hit.reason})`);
}
console.error(
  '\nUnstage them (git restore --staged <file>) and link to the public copy instead.' +
    '\nOnly if the owner confirms a file, add it to attachments-allowed.json.',
);
process.exit(1);
