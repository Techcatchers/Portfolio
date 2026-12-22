import { build } from 'esbuild';

/**
 * Bundles src/client/main.ts into one small script, as text for the page to carry inline:
 * no extra request, and never out of step with the HTML it drives.
 */
export async function siteScript(): Promise<string> {
  const result = await build({
    entryPoints: ['src/client/main.ts'],
    bundle: true,
    minify: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    legalComments: 'none',
    logLevel: 'silent',
  });
  const [script] = result.outputFiles;
  if (!script) throw new Error('esbuild wrote no script for the page');
  return script.text.trim();
}
