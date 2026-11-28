import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
}

const activeCard = (page: Page) => page.locator('.quest-panel[data-active]');

test.describe('Career Mode', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
  });

  test('leads with the headline and the CV link', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'I build AI agents and the backends they run on.',
    );
    await expect(page.getByRole('link', { name: 'Get CV' }).first()).toHaveAttribute(
      'href',
      'https://bit.ly/rishabh-cv-may19',
    );
  });

  test('has no accessibility violations', async ({ page }) => {
    await expectNoAxeViolations(page);
  });

  test('keeps the top bar to one row on phones', async ({ page, isMobile }) => {
    const bar = await page.getByRole('banner').boundingBox();
    expect(bar?.height ?? 0).toBeLessThanOrEqual(isMobile ? 72 : 96);
    await expect(page.getByRole('link', { name: 'Get CV' }).first()).toBeVisible();
  });

  test('never scrolls sideways', async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('never renders a placeholder as a link', async ({ page }) => {
    const hrefs = await page
      .locator('a[href]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(15);
    expect(hrefs.filter((href) => /\[[A-Z0-9_]+\]/.test(href))).toEqual([]);
  });

  test('publishes structured data for search engines and agents', async ({ page }) => {
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(json ?? '{}')).toMatchObject({ '@type': 'Person', name: 'Rishabh Agrawal' });
  });
});

test.describe('quest log', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
  });

  test('shows one quest at a time and swaps it in place', async ({ page }) => {
    await expect(page.locator('.quest-panel:visible')).toHaveCount(1);
    await expect(activeCard(page).getByRole('heading', { level: 3 })).toHaveText(
      'Senior Backend AI Engineer',
    );
    await page.getByRole('tab', { name: /Mave Health/ }).click();
    await expect(activeCard(page).getByRole('heading', { level: 3 })).toHaveText(
      'Senior Backend Engineer',
    );
    await expect(page.locator('.quest-panel:visible')).toHaveCount(1);
  });

  test('reading in order with Next never leaves the reader scrolled past the card', async ({
    page,
  }) => {
    for (let step = 0; step < 6; step += 1) {
      const next = activeCard(page).getByRole('button', { name: /^Next/ });
      await next.scrollIntoViewIfNeeded();
      await next.click();
      // The new card's top is on screen, below the sticky bar, with no scrolling back.
      await expect
        .poll(async () =>
          activeCard(page).evaluate((card) => {
            const { top } = card.getBoundingClientRect();
            return top >= 0 && top < window.innerHeight;
          }),
        )
        .toBe(true);
    }
    await expect(activeCard(page).getByRole('button', { name: /^Next/ })).toBeDisabled();
  });

  test('works from the keyboard', async ({ page }) => {
    await page.getByRole('tab', { selected: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { selected: true })).toContainText('Mave Health');
    await expect(page.getByRole('tab', { selected: true })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { selected: true })).toContainText('Chingu');
  });

  test('lists every quest when JavaScript is off', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(baseURL ?? './');
    await expect(page.locator('.quest-panel:visible')).toHaveCount(7);
    await expect(page.getByRole('tablist')).toBeHidden();
    await context.close();
  });
});

test.describe('the visitor', () => {
  test('sees an experience level worked out from their own date', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2028-01-10T12:00:00Z'));
    await page.goto('./');
    await expect(page.getByText('LV 8', { exact: true })).toBeVisible();
    await expect(page.getByText('8+ years shipping', { exact: false })).toBeVisible();
  });

  test('keeps the quests they read on the next visit', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('tab', { name: /Mave Health/ }).click();
    await page.reload();
    await expect(page.getByText('2 of 7 quests read')).toBeVisible();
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
    test(`${screen.name} (${String(screen.width)}px): no sideways scroll, a one-row top bar`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: screen.width, height: screen.height });
      await page.goto('./');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const bar = await page.getByRole('banner').boundingBox();
      expect(bar?.height ?? 0).toBeLessThanOrEqual(screen.width < 1024 ? 72 : 84);
    });
  }

  test('the quest rail shows half of the next tab until all seven fit', async ({ page }) => {
    for (const screen of SCREENS) {
      await page.setViewportSize({ width: screen.width, height: screen.height });
      await page.goto('./');
      const rail = page.getByRole('tablist');
      const visible = await rail.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return [...node.querySelectorAll('[role="tab"]')].map((tab) => {
          const { left, right, width } = tab.getBoundingClientRect();
          return (Math.min(right, box.right) - Math.max(left, box.left)) / width;
        });
      });
      const shown = visible.filter((part) => part > 0.01);
      if (screen.width >= 1024) {
        expect(shown.length).toBe(7);
        expect(Math.min(...shown)).toBeGreaterThan(0.99);
      } else {
        const partial = shown.at(-1) ?? 0;
        expect(partial).toBeGreaterThan(0.35);
        expect(partial).toBeLessThan(0.65);
      }
    }
  });
});

test.describe('Vaultie Trades trailer', () => {
  test('loads nothing from YouTube until play, then plays on the page', async ({ page }) => {
    const youtube: string[] = [];
    page.on('request', (request) => {
      if (/youtube|ytimg|googlevideo/.test(request.url())) youtube.push(request.url());
    });
    await page.goto('./');
    const cover = page.getByRole('link', { name: /^Play the trailer/ });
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
    const cover = page.getByRole('link', { name: /^Play the trailer/ });
    await cover.scrollIntoViewIfNeeded();
    const api = page.waitForRequest(/youtube\.com\/iframe_api/);
    await cover.click({ noWaitAfter: true });
    await api;
    expect(new URL(page.url()).hostname).toBe('localhost');
    await expect(cover).toBeHidden();
  });

  test('uses the official Google Play badge', async ({ page }) => {
    await page.goto('./');
    const badge = page.getByRole('img', { name: 'Get it on Google Play' });
    await expect(badge).toHaveAttribute('src', /google-play-badge\.png$/);
    const box = await badge.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(28);
  });
});

test('unknown pages return the 404 page', async ({ page }) => {
  const response = await page.goto('./no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});
