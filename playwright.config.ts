import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Portfolio';

/** End-to-end tests run against the built static export, served like GitHub Pages. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${String(PORT)}${BASE}/`,
    trace: 'retain-on-failure',
    // Locally, use the installed Chrome instead of downloading a browser.
    ...(process.env.CI ? {} : { channel: 'chrome' }),
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'node scripts/serve.mjs',
    url: `http://localhost:${String(PORT)}${BASE}/`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT) },
  },
});
