/**
 * The last step of `npm run build`: takes Next.js's own scripts out of every built page,
 * and deletes the files only they would load (src/lib/static-html.ts).
 */
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { isFrameworkFile, withoutFramework } from '../src/lib/static-html';

const OUT = resolve('out');
const files = (await readdir(OUT, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name));

let pages = 0;
let removed = 0;
for (const file of files) {
  const path = relative(OUT, file).split(sep).join('/');
  if (isFrameworkFile(path)) {
    await rm(file);
    removed += 1;
  } else if (path.endsWith('.html') && !path.startsWith('Portfolio/')) {
    await writeFile(file, withoutFramework(await readFile(file, 'utf8')));
    pages += 1;
  }
}
console.log(`Took the framework out of ${String(pages)} pages (${String(removed)} files).`);
