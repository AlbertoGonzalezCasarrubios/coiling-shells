// Visual regression tests in Chromium, Firefox and WebKit (tests/visual/):
//   npm run test:visual            compare with the reference images
//   npm run test:visual -- --update-snapshots   write new reference images
// The reference images depend on the browser and the operating system, so each
// platform keeps its own (tests/visual/screenshots/<platform>/<browser>/).
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../tests/visual',
  testMatch: '*.spec.mjs',
  snapshotPathTemplate: '{testDir}/screenshots/{platform}/{projectName}/{arg}{ext}',
  outputDir: '../other/playwright-results',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  reporter: [['list']],
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled', caret: 'hide', timeout: 20_000 } },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    locale: 'en-GB',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
  projects: [
    // With scroll bars that take room, as on a desktop with a mouse (headless Chrome hides them)
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 1,
        launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
      },
    },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } },
  ],
  webServer: { command: 'node tests/visual/serve.mjs', cwd: '..', url: 'http://127.0.0.1:4173/index.html', reuseExistingServer: true },
});
