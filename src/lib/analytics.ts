import { SITE_URL } from './structured-data';

/**
 * Cloudflare Web Analytics (the owner's call, 2026-12-21). It sets no cookies and
 * stores nothing on the device, so the site needs no consent banner. The token is
 * public by design: Cloudflare's own snippet puts it in the page.
 */
export const CLOUDFLARE_BEACON = {
  src: 'https://static.cloudflareinsights.com/beacon.min.js',
  token: '94b79419031c4b14bcc451ef933092ab',
} as const;

/** The live site's host. Only visits there count: never localhost, CI or a preview. */
export const LIVE_HOST = new URL(SITE_URL).hostname;

export function countsVisits(hostname: string): boolean {
  return hostname === LIVE_HOST;
}

/**
 * Adds Cloudflare's beacon to the page when it is the live site, and returns it;
 * returns null anywhere else. Called once the page is interactive, so it never
 * delays the first paint. A module script, as in Cloudflare's own snippet.
 */
export function addBeacon(doc: Document, hostname: string): HTMLScriptElement | null {
  if (!countsVisits(hostname)) return null;
  const script = doc.createElement('script');
  script.type = 'module';
  script.src = CLOUDFLARE_BEACON.src;
  script.dataset.cfBeacon = JSON.stringify({ token: CLOUDFLARE_BEACON.token });
  doc.body.append(script);
  return script;
}
