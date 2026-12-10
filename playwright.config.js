// Browser tests: they open serecolipringo.html from the file, as a user does, with no server and no browser flags.
import { defineConfig, devices } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';

const isCI = process.env.GITHUB_ACTIONS === 'true' || process.env.CI === 'true';

// Locally on macOS the tests drive the installed Google Chrome, so no browser download is needed.
// In CI, and on other systems, they use Playwright's Chromium (npx playwright install chromium).
const systemChrome = !isCI && process.platform === 'darwin';

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/*.spec.mjs',

  // one browser at a time: deterministic, and the passphrase tests are CPU-heavy by design (PBKDF2, 600,000 rounds)
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: isCI,

  reporter: isCI ? [['line'], ['html', { outputFolder: 'playwright-report', open: 'never' }]] : [['line']],
  // local runs keep test artifacts out of the Dropbox-synced repository folder
  outputDir: isCI ? 'test-results' : path.join(os.tmpdir(), 'serecolipringo-playwright', 'test-results'),

  timeout: 30_000,
  expect: { timeout: 5_000 },

  use: {
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], ...(systemChrome ? { channel: 'chrome' } : {}) },
    },
  ],
});
