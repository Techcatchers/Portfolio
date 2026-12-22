// @vitest-environment node
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { siteScript } from './site-script';

describe("the page's own script", () => {
  it('stays small, and brings no React, validation or content along', async () => {
    const script = await siteScript();
    // The page used to load about 190 KB of framework. An import that drags one back in
    // fails here first.
    expect(gzipSync(script).length).toBeLessThan(4096);
    expect(script).not.toMatch(/react|zod/i);
    expect(script).not.toContain('AuxoAI');
  });

  it('is safe to put inside a script tag', async () => {
    expect(await siteScript()).not.toContain('</script');
  });
});
