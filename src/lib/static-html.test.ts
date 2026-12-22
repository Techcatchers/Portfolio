import { describe, expect, it } from 'vitest';
import { isFrameworkFile, withoutFramework } from './static-html';

const ours =
  '<script data-site="boot">boot()</script><script type="module" data-site="main">main()</script>';
const jsonLd = '<script type="application/ld+json">{"@type":"Person"}</script>';

describe('withoutFramework', () => {
  it("takes Next.js's scripts and preloads out, and keeps ours and the structured data", () => {
    const html = [
      '<link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/a.js"/>',
      '<link rel="stylesheet" href="/_next/static/chunks/a.css"/>',
      '<script src="/_next/static/chunks/a.js" async=""></script>',
      `${ours}${jsonLd}<p>Text</p>`,
      '<script>(self.__next_f=self.__next_f||[]).push([0])</script>',
      '<script id="_R_">globalThis.TURBOPACK</script>',
    ].join('');
    expect(withoutFramework(html)).toBe(
      `<link rel="stylesheet" href="/_next/static/chunks/a.css"/>${ours}${jsonLd}<p>Text</p>`,
    );
  });

  it('stops the build when our own script is missing', () => {
    expect(() => withoutFramework('<p>Text</p>')).toThrow('lost its own script');
  });

  it('stops the build when a new version of Next.js leaves something behind', () => {
    const link = '<link rel="modulepreload" href="/_next/static/chunks/a.js"/>';
    expect(() => withoutFramework(ours + link)).toThrow('still in the page: /_next/static');
  });
});

describe('isFrameworkFile', () => {
  it('is the scripts and page data only the framework loads', () => {
    for (const path of ['_next/static/chunks/a.js', '_next/static/x/_buildManifest.js']) {
      expect(isFrameworkFile(path)).toBe(true);
    }
    for (const path of ['index.txt', '__next._tree.txt', '_not-found/index.txt']) {
      expect(isFrameworkFile(path)).toBe(true);
    }
    for (const path of ['robots.txt', 'index.html', '_next/static/media/a.woff2', 'og.png']) {
      expect(isFrameworkFile(path)).toBe(false);
    }
    expect(isFrameworkFile('_next/static/chunks/a.css')).toBe(false);
  });
});
