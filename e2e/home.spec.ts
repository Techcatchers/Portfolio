import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
}

/** Pixels the page scrolls sideways: always 0. */
const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/**
 * Links and buttons on screen that overlap one another. The closed menu, the drawing in
 * the replay story, cards scrolled out of a deck and content passing under the sticky
 * header don't count: nobody can tap them.
 */
/** GitHub links a reader can see right now: on screen, not behind the menu's backdrop. */
const githubOnScreen = (page: Page) =>
  page.getByRole('link', { name: /GitHub/ }).evaluateAll(
    (links) =>
      links.filter((link) => {
        const box = link.getBoundingClientRect();
        if (box.width === 0 || box.bottom <= 0 || box.top >= window.innerHeight) return false;
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return top !== null && link.contains(top);
      }).length,
  );

const overlappingControls = (page: Page) =>
  page.evaluate(() => {
    const header = document.querySelector('header');
    const below = header?.getBoundingClientRect().bottom ?? 0;
    const controls = [...document.querySelectorAll('a, button, summary')].filter((element) => {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0 || element.closest('.menu-sheet, .mock'))
        return false;
      if (!header?.contains(element) && box.top < below) return false;
      const deck = element.closest('.deck');
      if (!deck) return true;
      const view = deck.getBoundingClientRect();
      return box.left >= view.left - 1 && box.right <= view.right + 1;
    });
    const pairs: string[] = [];
    controls.forEach((a, i) => {
      for (const b of controls.slice(i + 1)) {
        if (a.contains(b) || b.contains(a)) continue;
        const one = a.getBoundingClientRect();
        const two = b.getBoundingClientRect();
        const x = Math.min(one.right, two.right) - Math.max(one.left, two.left);
        const y = Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top);
        if (x > 1 && y > 1) pairs.push(`${a.textContent} / ${b.textContent}`);
      }
    });
    return pairs;
  });

/** For each deck: does it scroll, and if so, does part of a card stick out at the right? */
const deckPeeks = (page: Page) =>
  page.locator('.deck').evaluateAll((decks) =>
    decks.map((deck) => {
      const view = deck.getBoundingClientRect();
      const scrolls = deck.scrollWidth > deck.clientWidth + 1;
      const peeks = [...deck.children].some((card) => {
        const box = card.getBoundingClientRect();
        return box.left < view.right - 24 && box.right > view.right + 24;
      });
      return { name: deck.getAttribute('aria-label'), scrolls, peeks };
    }),
  );

/**
 * Headings in the display face whose lines touch: for each line break, the space between
 * the line's lowest ink (a "g", "p" or "y") and the next line's highest (an "l" or a
 * capital), measured from the glyphs themselves. Big Shoulders has long descenders, so a
 * tight line height lets them reach the line below.
 */
const touchingHeadingLines = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) throw new Error('no canvas');
    const touching: string[] = [];
    for (const heading of document.querySelectorAll<HTMLElement>('h1, h2, h3, h4')) {
      const style = getComputedStyle(heading);
      if (!/^"?display\b/.test(style.fontFamily) || heading.offsetParent === null) continue;
      const size = parseFloat(style.fontSize);
      const leading = parseFloat(style.lineHeight) || size;
      // The words in reading order, a new line wherever the text drops by half a line
      // (cards are tilted, so the words of one line don't share an exact top).
      const lines: string[] = [];
      let lineTop: number | null = null;
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (const word of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, word.index);
          range.setEnd(node, word.index + word[0].length);
          const top = range.getClientRects()[0]?.top;
          if (top === undefined) continue;
          if (lineTop === null || top - lineTop > leading / 2) {
            lineTop = top;
            lines.push(word[0]);
          } else {
            lines[lines.length - 1] += ` ${word[0]}`;
          }
        }
      }
      // Measured at 1000px and scaled: at the heading's own size, Linux rounds each letter's
      // bounds up to a whole pixel, more than the gap itself.
      ctx.font = `${style.fontWeight} 1000px ${style.fontFamily}`;
      for (let i = 0; i + 1 < lines.length; i++) {
        const above = ctx.measureText(lines[i] ?? '');
        const below = ctx.measureText(lines[i + 1] ?? '');
        const ink = above.actualBoundingBoxDescent + below.actualBoundingBoxAscent;
        const gap = leading - (ink / 1000) * size;
        if (gap < 0) touching.push(`${lines[i] ?? ''} / ${lines[i + 1] ?? ''}`);
      }
    }
    return touching;
  });

test.describe('the page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
  });

  test('leads with the headline, the CV and GitHub', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'I build AI agents and the backends they run on.',
    );
    await expect(page.getByRole('link', { name: 'Get CV' }).first()).toHaveAttribute(
      'href',
      'https://bit.ly/rishabh-cv-may19',
    );
    await expect(page.getByRole('banner').getByRole('link', { name: /GitHub/ })).toBeVisible();
  });

  test('has no accessibility violations', async ({ page }) => {
    await expectNoAxeViolations(page);
  });

  test('has no accessibility violations further down, mid-animation', async ({ page }) => {
    await page.locator('#research .story').evaluate((story) => {
      window.scrollTo(
        0,
        story.getBoundingClientRect().top +
          window.scrollY +
          (story as HTMLElement).offsetHeight / 2,
      );
    });
    await expectNoAxeViolations(page);
  });

  test('keeps the header to one row, without the CV', async ({ page, isMobile }) => {
    const bar = await page.getByRole('banner').boundingBox();
    expect(bar?.height ?? 0).toBeLessThanOrEqual(isMobile ? 64 : 72);
    await expect(page.getByRole('banner').getByRole('link', { name: 'Get CV' })).toHaveCount(0);
  });

  test('never scrolls sideways', async ({ page }) => {
    expect(await sidewaysOverflow(page)).toBe(0);
  });

  test('never renders a placeholder as a link', async ({ page }) => {
    const hrefs = await page
      .locator('a[href]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(30);
    expect(hrefs.filter((href) => /\[[A-Z0-9_]+\]/.test(href))).toEqual([]);
  });

  test('opens every link to another site in a new tab, and says so', async ({ page }) => {
    const links = await page.locator('a[href]').evaluateAll((all) =>
      (all as HTMLAnchorElement[]).map((link) => ({
        href: link.getAttribute('href') ?? '',
        // A video's poster plays on the page; it isn't a way out.
        leaves: link.origin !== location.origin && /^http/.test(link.href) && !link.dataset.video,
        newTab: link.target === '_blank' && link.relList.contains('noopener'),
        note: document.getElementById(link.getAttribute('aria-describedby') ?? '')?.textContent,
      })),
    );
    const out = links.filter((link) => link.leaves);
    expect(out.length).toBeGreaterThan(25);
    expect(out.filter((link) => !link.newTab || link.note !== 'Opens in a new tab')).toEqual([]);
    // Sections, the email address and the videos stay in this tab.
    expect(links.filter((link) => !link.leaves && link.newTab)).toEqual([]);
  });

  test('keeps the page open, where it was, behind a link to another site', async ({
    page,
    context,
  }) => {
    await context.route('https://pypi.org/**', (route) => route.fulfill({ body: 'PyPI' }));
    const link = page.locator('#projects a[href^="https://pypi.org/"]').first();
    await link.scrollIntoViewIfNeeded();
    const address = page.url();
    const [opened] = await Promise.all([context.waitForEvent('page'), link.click()]);
    await expect(opened).toHaveURL(/^https:\/\/pypi\.org\//);
    expect(page.url()).toBe(address);
    await expect(link).toBeInViewport();
  });

  test('gives link previews a 1200×630 PNG with alt text, shown large on Google', async ({
    page,
  }) => {
    const og = page.locator('meta[property="og:image"]');
    const url = new URL((await og.getAttribute('content')) ?? '');
    expect(url.origin + url.pathname).toBe('https://techcatchers.github.io/og.png');
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', url.href);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /.+/);
    // Served here as it will be on GitHub Pages: a real PNG, by its extension.
    const image = await page.request.get(url.pathname);
    expect(image.status()).toBe(200);
    expect(image.headers()['content-type']).toBe('image/png');
    const png = await image.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(png.length).toBeLessThan(300 * 1024);
    // Google may show it large in results, not only as a thumbnail.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /\bmax-image-preview:large\b/,
    );
  });

  test('shows the card mark as its icon, in a tab, on Google and on an iPhone', async ({
    page,
  }) => {
    const links = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
    const icons = await links.evaluateAll((all) =>
      all.map((link) => [
        link.getAttribute('rel'),
        link.getAttribute('href'),
        link.getAttribute('sizes'),
      ]),
    );
    expect(icons).toEqual([
      ['icon', '/icon-16.png', '16x16'],
      ['icon', '/icon-32.png', '32x32'],
      ['icon', '/icon-192.png', '192x192'],
      ['apple-touch-icon', '/apple-touch-icon.png', '180x180'],
    ]);
    for (const [, href, sizes] of icons) {
      // Served as GitHub Pages will: a real PNG, by its extension, at its size.
      const image = await page.request.get(href ?? '');
      expect(image.status()).toBe(200);
      expect(image.headers()['content-type']).toBe('image/png');
      const png = await image.body();
      const side = Number(sizes?.split('x')[0]);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([side, side]);
    }
  });

  test('forwards the old /Portfolio/ address to the same section here', async ({ page }) => {
    await page.goto('/Portfolio/#projects');
    await expect(page).toHaveURL(/\/#projects$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('keeps the Google Search Console ownership tag', async ({ page }) => {
    await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute(
      'content',
      'leof_WATOXjm723WFSvuBA4Kl6i2A2VLwBbG0i8E9y0',
    );
  });

  test('tells search engines the words people search with my name', async ({ page }) => {
    await expect(page).toHaveTitle(/^Rishabh Agrawal Portfolio \| .*Engineer, Bangalore$/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /^Portfolio of Rishabh Agrawal, .*Bangalore \(Bengaluru\), India\. \d+\+ years /,
    );
    // A shared link keeps its own title, with my full job title.
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Rishabh Agrawal, Senior Backend & Applied AI Engineer',
    );
  });

  test('publishes structured data for search engines and agents', async ({ page }) => {
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(json ?? '{}')).toMatchObject({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'ProfilePage', mainEntity: { '@id': expect.stringContaining('#person') } },
        { '@type': 'WebSite', name: 'Rishabh Agrawal' },
        { '@type': 'Person', name: 'Rishabh Agrawal' },
        { '@type': 'VideoGame', name: 'Vaultie Trades: Card Tycoon' },
      ],
    });
  });

  test('serves the photos as WebP sized for the screen, and never the JPEG as well', async ({
    page,
  }) => {
    const photos: string[] = [];
    page.on('response', (response) => {
      if (response.url().includes('/images/')) photos.push(response.url());
    });
    await page.goto('./');
    // Every video poster and screenshot: the trailer, and a picture on each Earlier
    // projects card.
    const posters = page.locator('.film img, .shot img');
    await expect(posters).toHaveCount(5);
    for (const poster of await posters.all()) {
      await poster.scrollIntoViewIfNeeded();
      await expect(poster).toHaveJSProperty('complete', true);
    }
    expect(photos.filter((url) => /\.jpe?g$/.test(url))).toEqual([]);
    const shown = await page
      .locator('img')
      .evaluateAll((images) => images.map((image) => (image as HTMLImageElement).currentSrc));
    expect(
      // Every photo, poster and screenshot (the Google Play badge is Google's own PNG).
      shown.filter((url) => /\.(?:webp|jpe?g)$/.test(url)).sort((a, b) => a.localeCompare(b)),
    ).toEqual([
      expect.stringMatching(/buddies-demo-\d+\.webp$/),
      expect.stringMatching(/doodle-live-demo-\d+\.webp$/),
      expect.stringMatching(/dr-assist-\d+\.webp$/),
      expect.stringMatching(/geeksters-demo-\d+\.webp$/),
      expect.stringMatching(/rishabh-\d+\.webp$/),
      expect.stringMatching(/vaultie-trailer-\d+\.webp$/),
    ]);
  });

  test('lands section links below the sticky header', async ({ page, isMobile }) => {
    if (isMobile) {
      await page.locator('summary', { hasText: 'Open menu' }).click();
      await page.locator('.menu-sheet').getByRole('link', { name: 'Projects' }).click();
    } else {
      await page
        .getByRole('navigation', { name: 'Sections' })
        .getByRole('link', { name: 'Projects' })
        .click();
    }
    const header = await page.getByRole('banner').boundingBox();
    await expect
      .poll(
        async () =>
          (await page.getByRole('heading', { name: 'Projects', level: 2 }).boundingBox())?.y ?? 0,
      )
      .toBeGreaterThanOrEqual(header?.height ?? 0);
  });
});

test.describe('phone menu', () => {
  test.skip(({ isMobile }) => !isMobile, 'Phones only: from 1024px the nav is in the header');

  test('opens under the header, and closes on a link, Escape or a tap outside', async ({
    page,
  }) => {
    await page.goto('./');
    // A <summary>: browsers expose it as a disclosure button.
    const open = page.locator('summary', { hasText: 'Open menu' });
    await open.click();
    const sheet = page.locator('.menu-sheet');
    await expect(sheet.getByRole('link', { name: 'Experience' })).toBeVisible();
    const header = await page.getByRole('banner').boundingBox();
    expect((await sheet.boundingBox())?.y).toBeCloseTo((header?.y ?? 0) + (header?.height ?? 0), 0);
    expect(await overlappingControls(page)).toEqual([]);
    await expectNoAxeViolations(page);
    // The header's GitHub button is right there, so the sheet doesn't add a second one.
    expect(await githubOnScreen(page)).toBe(1);

    await sheet.getByRole('link', { name: 'Experience' }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/#work$/);

    await open.click();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    const bottom = await sheet.evaluate((node) => node.getBoundingClientRect().bottom);
    // The page is dimmed behind the sheet: a tap there closes the menu and nothing else.
    await page.mouse.click(40, bottom + 40);
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/#work$/);
  });
});

test.describe('decks', () => {
  test('touch screens swipe the decks, with no arrows', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'A phone');
    await page.goto('./');
    for (const name of ['Next role', 'Previous role', 'Next project', 'Previous project']) {
      await expect(page.getByRole('button', { name })).toBeHidden();
    }
    for (const deck of await deckPeeks(page)) {
      expect(deck, deck.name ?? '').toMatchObject({ scrolls: true, peeks: true });
    }
  });

  test('the arrows move the Experience deck one card at a time, to the end', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Touch screens swipe instead');
    await page.goto('./');
    const deck = page.getByRole('list', { name: 'Roles, newest first' });
    const previous = page.getByRole('button', { name: 'Previous role' });
    const next = page.getByRole('button', { name: 'Next role' });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await next.click();
    await expect.poll(() => deck.evaluate((node) => node.scrollLeft)).toBeGreaterThan(200);
    await expect(previous).toHaveAttribute('aria-disabled', 'false');
    for (let press = 0; press < 8; press += 1) {
      if ((await next.getAttribute('aria-disabled')) === 'true') break;
      await next.click();
      await page.waitForTimeout(400);
    }
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    // Inactive, not disabled: it keeps keyboard focus.
    await expect(next).not.toHaveAttribute('disabled');
    // The last card has come fully into the deck.
    const inside = await deck.evaluate((node) => {
      const view = node.getBoundingClientRect();
      const last = node.lastElementChild?.getBoundingClientRect();
      return last ? last.left >= view.left - 1 && last.right <= view.right + 1 : false;
    });
    expect(inside).toBe(true);
  });

  test('an achievement links to its role, brought into view in the Experience deck', async ({
    page,
  }) => {
    await page.goto('./');
    const hand = page.getByRole('list', { name: 'Achievements, biggest first' });
    const link = hand.getByRole('link', { name: 'Dietpixels (see the role)' }).first();
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page).toHaveURL(/#role-mobiux-dietpixels$/);
    const card = page.locator('#role-mobiux-dietpixels');
    await expect(card).toBeInViewport();
    // Fully inside the deck, not cut off at its edge.
    await expect
      .poll(() =>
        card.evaluate((node) => {
          const deck = node.closest('.deck')?.getBoundingClientRect();
          const box = node.getBoundingClientRect();
          return deck ? box.left >= deck.left - 1 && box.right <= deck.right + 1 : false;
        }),
      )
      .toBe(true);
  });

  test('lay out as grids with every card shown when JavaScript is off', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(baseURL ?? './');
    await expect(page.getByRole('button', { name: 'Next role' })).toBeHidden();
    for (const deck of await deckPeeks(page)) {
      expect(deck.scrolls, deck.name ?? '').toBe(false);
    }
    await expect(
      page.getByRole('list', { name: 'Roles, newest first' }).getByRole('article'),
    ).toHaveCount(7);
    expect(await sidewaysOverflow(page)).toBe(0);
    await context.close();
  });
});

test.describe('the replay story', () => {
  test('plays as you scroll: step 1 first, step 3 at the end', async ({ page }) => {
    await page.goto('./');
    const story = page.locator('#research .story');
    const supported = await page.evaluate(() => CSS.supports('animation-timeline: view()'));
    test.skip(!supported, 'This browser has no scroll-driven animations; the static figure shows');
    const viewport = page.viewportSize()?.height ?? 0;
    expect((await story.boundingBox())?.height ?? 0).toBeGreaterThan(viewport * 2);

    const scrollTo = (share: number) =>
      story.evaluate((node, part) => {
        const top = node.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top + ((node as HTMLElement).offsetHeight - window.innerHeight) * part);
      }, share);
    const opacity = (step: number) =>
      page
        .locator(`.step-${String(step)}`)
        .evaluate((node) => Number(getComputedStyle(node).opacity));

    await scrollTo(0.05);
    await expect.poll(() => opacity(1)).toBeGreaterThan(0.9);
    await expect.poll(() => opacity(3)).toBeLessThan(0.1);
    await expect(page.locator('.story-stage .mock')).toBeInViewport();
    await scrollTo(0.98);
    await expect.poll(() => opacity(3)).toBeGreaterThan(0.9);
    await expect.poll(() => opacity(1)).toBeLessThan(0.1);
    await expect(page.locator('.story-stage .mock')).toBeInViewport();
  });

  test('is a plain figure with reduced motion: every step listed, nothing pinned', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(baseURL ?? './');
    const steps = page.locator('.story-steps > li');
    await expect(steps).toHaveCount(3);
    for (const step of await steps.all()) {
      await step.scrollIntoViewIfNeeded();
      await expect(step).toBeVisible();
      expect(await step.evaluate((node) => getComputedStyle(node).opacity)).toBe('1');
    }
    const story = await page.locator('#research .story').boundingBox();
    expect(story?.height ?? 0).toBeLessThan((page.viewportSize()?.height ?? 0) * 1.5);
    await context.close();
  });
});

test.describe('the visitor', () => {
  test('sees years of experience worked out from their own date', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2028-01-10T12:00:00Z'));
    await page.goto('./');
    await expect(
      page.getByText("I've built backends for 8+ years", { exact: false }),
    ).toBeVisible();
    await expect(
      page.getByText('doing it professionally for 8+ years', { exact: false }),
    ).toBeVisible();
  });

  test('keeps the sections they saw on the next visit', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The counter shows in the header from 1280px; the phone menu has its own');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('./');
    await expect(page.getByText('0 of 7 seen')).toBeVisible();
    await page.locator('#achievements').scrollIntoViewIfNeeded();
    await expect(page.getByText(/^[1-7] of 7 seen$/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/^[1-7] of 7 seen$/)).toBeVisible();
  });
});

/** Every screen, from a small phone to a wide desktop. */
const SCREENS = [
  { name: 'small phone', width: 320, height: 640 },
  { name: 'phone', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'wide', width: 1920, height: 1080 },
];

test.describe('every screen size', () => {
  test.skip(({ isMobile }) => isMobile, 'Sizes are set by hand; one browser covers them');

  for (const screen of SCREENS) {
    test(`${screen.name} (${String(screen.width)}px): fits, nothing overlaps, decks peek`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: screen.width, height: screen.height });
      await page.goto('./');
      expect(await sidewaysOverflow(page)).toBe(0);

      // One GitHub link on the first screen: the header's (hidden below 360px for the name).
      expect(await githubOnScreen(page), 'GitHub links').toBe(screen.width < 360 ? 0 : 1);

      const bar = await page.getByRole('banner').boundingBox();
      expect(bar?.height ?? 0).toBeLessThanOrEqual(screen.width < 1024 ? 64 : 72);

      // Check each stretch of the page as a reader would meet it.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += screen.height) {
        await page.evaluate((top) => {
          window.scrollTo(0, top);
        }, y);
        expect(await overlappingControls(page), `at ${String(y)}px`).toEqual([]);
      }

      for (const deck of await deckPeeks(page)) {
        const earlier = deck.name?.startsWith('Earlier projects') ?? false;
        if (earlier && screen.width >= 1920) {
          // Wide enough for every card: nothing left to peek at.
          expect(deck.peeks, `${deck.name ?? ''} fits`).toBe(false);
        } else if (deck.name === 'Roles, newest first' || earlier || screen.width < 768) {
          expect(deck, deck.name ?? '').toMatchObject({ scrolls: true, peeks: true });
        } else {
          expect(deck.scrolls, `${deck.name ?? ''} is a grid`).toBe(false);
        }
      }

      // In each row of project cards, every title starts at the same height in its card.
      for (const label of ['More projects', 'Earlier projects']) {
        const offsets = await page
          .locator(`ul[aria-label^="${label}"] article`)
          .evaluateAll((cards) =>
            cards.map((card) => {
              const title = card.querySelector('h3, h4');
              const top = title?.getBoundingClientRect().top ?? 0;
              return Math.round(top - card.getBoundingClientRect().top);
            }),
          );
        expect(new Set(offsets).size, `${label}: ${offsets.join(', ')}`).toBe(1);
      }

      // No heading's lines touch, however its words wrap at this width.
      expect(await touchingHeadingLines(page)).toEqual([]);

      // The pinned stage of the replay story fits on screen under the header.
      const stage = await page.locator('.story-grid').evaluate((node) => node.scrollHeight);
      expect(stage).toBeLessThanOrEqual(screen.height - (bar?.height ?? 0));

      // The profile logos in the footer sit on one row, every one at least 44px.
      const logos = await page
        .getByRole('navigation', { name: 'Find me on' })
        .getByRole('link')
        .evaluateAll((links) =>
          links.map((link) => {
            const box = link.getBoundingClientRect();
            return { top: Math.round(box.top), size: Math.min(box.width, box.height) };
          }),
        );
      expect(logos.length).toBeGreaterThanOrEqual(5);
      expect(new Set(logos.map((logo) => logo.top)).size, 'one row').toBe(1);
      for (const logo of logos) expect(logo.size).toBeGreaterThanOrEqual(44);
    });
  }
});

test.describe('more articles', () => {
  test('open from the keyboard, accessibly, and close again', async ({ page }) => {
    await page.goto('./');
    const writing = page.locator('#writing');
    const hidden = writing.getByRole('link', { name: /Bitly API/ });
    await expect(writing.getByRole('link', { name: /7x faster/ })).toBeVisible();
    await expect(hidden).toBeHidden();
    const toggle = writing.getByText('3 more articles');
    expect((await toggle.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(hidden).toBeVisible();
    expect(await sidewaysOverflow(page)).toBe(0);
    await expectNoAxeViolations(page);
    await page.keyboard.press('Enter');
    await expect(hidden).toBeHidden();
  });

  test('open without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('./');
    await page.getByText('3 more articles').click();
    await expect(page.locator('#writing').getByRole('link', { name: /Bitly API/ })).toBeVisible();
    await context.close();
  });
});

test.describe('weight', () => {
  // Next.js builds the page and stays out of it (scripts/strip-framework.ts). If its
  // scripts come back, a phone runs 190 KB of JavaScript for a menu and some arrows.
  test('loads no script file: the page carries its own small one', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url());
    });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    expect(scripts).toEqual([]);
    await expect(page.locator('script[data-site="main"]')).toHaveCount(1);
  });
});

test.describe('analytics', () => {
  test('sends nothing to Cloudflare from anywhere but the live site', async ({ page }) => {
    const beacons: string[] = [];
    page.on('request', (request) => {
      if (/cloudflareinsights/.test(request.url())) beacons.push(request.url());
    });
    await page.goto('./');
    await page.waitForLoadState('networkidle');
    expect(beacons).toEqual([]);
    await expect(page.locator('script[data-cf-beacon]')).toHaveCount(0);
  });
});

test.describe('Vaultie Trades trailer', () => {
  test('loads nothing from YouTube until play, then plays on the page', async ({ page }) => {
    const youtube: string[] = [];
    page.on('request', (request) => {
      if (/youtube|ytimg|googlevideo/.test(request.url())) youtube.push(request.url());
    });
    await page.goto('./');
    const cover = page.getByRole('link', { name: /^Play Vaultie Trades/ });
    await cover.scrollIntoViewIfNeeded();
    await expect(cover.locator('img')).toBeVisible();
    expect(youtube).toEqual([]);

    await cover.click();
    await expect(cover).toBeHidden();
    await expect.poll(() => youtube.some((url) => url.includes('iframe_api'))).toBe(true);
    expect(page.url()).not.toContain('youtu');
  });

  test('a tap before the page is ready still plays here, not on YouTube', async ({ page }) => {
    // Hold the page's code back, as a slow phone network would.
    await page.route('**/_next/static/chunks/*.js', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.goto('./', { waitUntil: 'commit' });
    const cover = page.getByRole('link', { name: /^Play Vaultie Trades/ });
    await cover.scrollIntoViewIfNeeded();
    const api = page.waitForRequest(/youtube\.com\/iframe_api/);
    await cover.click({ noWaitAfter: true });
    await api;
    expect(new URL(page.url()).hostname).toBe('localhost');
    await expect(cover).toBeHidden();
  });

  test('uses the official Google Play badge, at least 28px tall, in line with the text', async ({
    page,
  }) => {
    // Measured at rest: mid-animation the card is slightly turned as it slides in.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    const badge = page.getByRole('img', { name: 'Get it on Google Play' });
    await badge.scrollIntoViewIfNeeded();
    await expect(badge).toHaveAttribute('src', /google-play-badge\.png$/);
    const box = await badge.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(28);
    // Its left edge meets the text's, and the clear space (a quarter of its height) stays
    // inside the card.
    const card = page.locator('article', { has: badge });
    const text = card.getByText('I designed this business card game', { exact: false });
    const [textBox, cardBox] = await Promise.all([text.boundingBox(), card.boundingBox()]);
    expect(Math.abs((box?.x ?? 0) - (textBox?.x ?? 0))).toBeLessThan(1);
    const clear = (box?.height ?? 0) / 4;
    expect((box?.x ?? 0) - clear).toBeGreaterThanOrEqual(cardBox?.x ?? 0);
    expect((box?.y ?? 0) + (box?.height ?? 0) + clear).toBeLessThanOrEqual(
      (cardBox?.y ?? 0) + (cardBox?.height ?? 0),
    );
  });
});

test.describe('Earlier projects demos', () => {
  test('load nothing from YouTube until play, then play on their card', async ({ page }) => {
    const youtube: string[] = [];
    page.on('request', (request) => {
      if (/youtube|ytimg|googlevideo/.test(request.url())) youtube.push(request.url());
    });
    await page.goto('./');
    const deck = page.getByRole('list', { name: /^Earlier projects/ });
    for (const name of [
      'Play Doodle Live demo',
      'Play Buddies demo',
      'Play Geeksters, the TCS Inframind 2018 case solution',
    ]) {
      const cover = deck.getByRole('link', { name });
      await cover.scrollIntoViewIfNeeded();
      await expect(cover.locator('img')).toBeVisible();
      // The play button fits the poster, at least 44px across.
      const button = await cover.locator('i').boundingBox();
      expect(button?.width ?? 0).toBeGreaterThanOrEqual(44);
    }
    expect(youtube).toEqual([]);

    const doodle = deck.getByRole('link', { name: 'Play Doodle Live demo' });
    await doodle.click();
    await expect(doodle).toBeHidden();
    await expect.poll(() => youtube.some((url) => url.includes('iframe_api'))).toBe(true);
    await expect(deck.locator('article', { hasText: 'Doodle Live' }).locator('iframe')).toHaveCount(
      1,
    );
    expect(new URL(page.url()).hostname).toBe('localhost');
  });

  test('open every card with a picture of one size, demo or screenshot', async ({
    page,
    isMobile,
  }) => {
    await page.goto('./');
    const deck = page.getByRole('list', { name: /^Earlier projects/ });
    const cards = deck.locator('article');
    const count = await cards.count();
    const sizes: { width: number; height: number }[] = [];
    for (let index = 0; index < count; index += 1) {
      // The picture comes first on every card.
      const picture = cards.nth(index).locator('.film, .shot');
      await expect(picture).toHaveCount(1);
      const box = await picture.boundingBox();
      sizes.push({ width: Math.round(box?.width ?? 0), height: Math.round(box?.height ?? 0) });
    }
    expect(new Set(sizes.map((size) => `${String(size.width)}x${String(size.height)}`)).size).toBe(
      1,
    );
    // A screenshot has nothing to press.
    await expect(deck.locator('.shot a, .shot button')).toHaveCount(0);
    // On a desktop, the arrows move the deck too.
    if (!isMobile) {
      const next = page.getByRole('button', { name: 'Next project' });
      await expect(next).toHaveAttribute('aria-disabled', 'false');
      await next.click();
      await expect.poll(() => deck.evaluate((node) => node.scrollLeft)).toBeGreaterThan(100);
    }
  });
});

test('unknown pages return the 404 page', async ({ page }) => {
  const response = await page.goto('./no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});
