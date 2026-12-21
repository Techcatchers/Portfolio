/** The site's base path: none, as it is served at the root; NEXT_PUBLIC_BASE_PATH sets one at build time. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Prefixes a site-relative asset path (`/images/x.jpg`) with the base path. */
export function asset(path: string): string {
  if (!path.startsWith('/')) {
    throw new Error(`Asset paths start with "/", got "${path}"`);
  }
  return `${BASE_PATH}${path}`;
}
