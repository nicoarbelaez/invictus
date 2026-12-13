import { defineConfig, devices } from '@playwright/test'

/**
 * Layout tests that need a real browser (jsdom has no layout). They run against the
 * built site: `pnpm build` first. PW_CHANNEL=msedge uses the installed Edge instead
 * of downloading Chromium (`pnpm exec playwright install chromium`).
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4322',
    channel: process.env.PW_CHANNEL,
  },
  projects: [
    {
      name: 'mobile-360',
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 } },
    },
    {
      name: 'mobile-390',
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: 'pnpm exec astro preview --port 4322',
    url: 'http://localhost:4322',
    reuseExistingServer: !process.env.CI,
  },
})
