/**
 * Next.js builds the page, but the page doesn't need Next.js: nothing on it is a React
 * component in the browser. So the build takes the framework's scripts back out of the
 * HTML (about 190 KB, and 127 KB of page data) and leaves only ours, which are marked
 * `data-site`, and the structured data.
 */
const SCRIPT = /<script\b([^>]*)>[\s\S]*?<\/script>/g;
const SCRIPT_PRELOAD = /<link\b(?=[^>]*\bas="script")[^>]*>/g;

export function withoutFramework(html: string): string {
  const lean = html
    .replace(SCRIPT, (script, attributes: string) =>
      /\bdata-site="|\btype="application\/ld\+json"/.test(attributes) ? script : '',
    )
    .replace(SCRIPT_PRELOAD, '');
  // Next's output changes between versions: stop the build, don't ship a half-stripped page.
  if (!lean.includes('data-site="main"')) throw new Error('The page lost its own script');
  const left = /\/_next\/[^"')\s]+\.js\b|__next_f/.exec(lean);
  if (left) throw new Error(`The framework is still in the page: ${left[0]}`);
  return lean;
}

/** Files in out/ that only the framework's scripts would have asked for. */
export function isFrameworkFile(path: string): boolean {
  if (path.startsWith('_next/static/')) return path.endsWith('.js');
  return path.endsWith('.txt') && path !== 'robots.txt';
}
