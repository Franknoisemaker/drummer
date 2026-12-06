// Real-browser layout checks (Story 1.2): the built app served by `vite preview` at /drummer/.
// CI uses Playwright's bundled Chromium; set PLAYWRIGHT_CHANNEL=chrome to use an installed Google Chrome
// instead (e.g. on macOS versions the bundled Chromium no longer supports).
import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.spec.ts',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/drummer/`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: process.env.PLAYWRIGHT_CHANNEL || undefined },
    },
  ],
  webServer: {
    // Build first so the checks never run against a stale dist. A server already running locally is reused.
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    timeout: 180_000,
    url: `http://localhost:${PORT}/drummer/`,
    reuseExistingServer: !process.env.CI,
  },
})
