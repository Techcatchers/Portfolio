import { afterEach, describe, expect, it } from 'vitest';
import { addBeacon, CLOUDFLARE_BEACON, countsVisits, LIVE_HOST } from './analytics';

describe('analytics', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('counts visits on the live site only', () => {
    expect(LIVE_HOST).toBe('techcatchers.github.io');
    expect(countsVisits('techcatchers.github.io')).toBe(true);
    for (const host of [
      'localhost',
      '127.0.0.1',
      'rishabh-portfolio-preview.b2-relay.workers.dev',
    ]) {
      expect(countsVisits(host), host).toBe(false);
    }
  });

  it("adds Cloudflare's beacon as a module, with the site's token, on the live site", () => {
    const script = addBeacon(document, LIVE_HOST);
    expect(script).not.toBeNull();
    expect(script?.src).toBe('https://static.cloudflareinsights.com/beacon.min.js');
    expect(script?.type).toBe('module');
    expect(JSON.parse(script?.dataset.cfBeacon ?? '{}')).toEqual({
      token: CLOUDFLARE_BEACON.token,
    });
    expect(CLOUDFLARE_BEACON.token).toMatch(/^[0-9a-f]{32}$/);
    expect(document.body.querySelectorAll('script')).toHaveLength(1);
  });

  it('adds nothing anywhere else', () => {
    expect(addBeacon(document, 'localhost')).toBeNull();
    expect(document.body.querySelectorAll('script')).toHaveLength(0);
  });
});
