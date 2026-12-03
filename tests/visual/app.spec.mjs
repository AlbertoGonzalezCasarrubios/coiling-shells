// Visual regression: parts of the interface compared with reference images, in
// Chromium, Firefox and WebKit (config/playwright.config.mjs). The libraries the app
// loads from jsDelivr are served from node_modules and the web fonts are left out, so
// that nothing depends on the network; the 3D view is compared with a tolerance, as
// WebGL may differ slightly between runs. The reference images exist for macOS only,
// so the continuous integration (Linux) runs only the tests without them
// (--grep-invert @screenshot).
import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
// The Nautilus preset, solid, seen from the side
const NAUTILUS = 'W=3.05&D=0&T=0&S=0.71&N=4&h=1&v=0&m=solid';

test.beforeEach(async ({ page }) => {
  await page.route('https://cdn.jsdelivr.net/npm/**', async (route) => {
    const m = /npm\/((?:@[^/]+\/)?[^@/]+)@([^/]+)\/([^?#]*)/.exec(route.request().url());
    const file = m && join(ROOT, 'node_modules', m[1], normalize(m[3]).replace(/^(\.\.[/\\])+/, ''));
    if (file && existsSync(file)) {
      const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'application/octet-stream';
      return route.fulfill({ body: readFileSync(file), contentType: type });
    }
    return route.continue();
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  // English, and the welcome guide already seen
  await page.addInitScript(() => {
    localStorage.setItem('coiling-shells.lang', 'en');
    localStorage.setItem('coiling-shells.welcome', '1');
  });
});

/** Opens the app at an address and waits until it has drawn the shell and any pattern. */
async function open(page, hash = '') {
  await page.goto(`/index.html${hash ? `#${hash}` : ''}`);
  await page.waitForFunction(() => document.querySelector('#view canvas, canvas')?.width > 0);
  await page.waitForFunction(() => document.getElementById('patternStatus')?.hidden !== false, null, { timeout: 60_000 });
  await page.waitForTimeout(1500);
}

test('morphospace chart', { tag: '@screenshot' }, async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const d = /** @type {HTMLDetailsElement} */ (document.getElementById('morphoDrawer'));
    d.open = true;
    d.scrollIntoView();
  });
  await page.waitForTimeout(500);
  await expect(page.locator('#morpho')).toHaveScreenshot('morphospace.png');
});

test('pigmentation record of the Oliva preset', { tag: '@screenshot' }, async ({ page }) => {
  await open(page, 'm=solid&pg=1&pp=oliva');
  await page.locator('[data-tab=pigment]').first().click();
  await page.waitForTimeout(500);
  await expect(page.locator('.st-scroll')).toHaveScreenshot('oliva-record.png');
});

test('Theory window', { tag: '@screenshot' }, async ({ page }) => {
  await open(page);
  await page.evaluate(() => document.getElementById('openInfo').click()); // in the Help menu
  await page.waitForTimeout(3000); // MathJax
  await expect(page.locator('#info')).toHaveScreenshot('theory.png');
});

test('whole window with the Nautilus', { tag: '@screenshot' }, async ({ page }) => {
  await open(page, NAUTILUS);
  await expect(page).toHaveScreenshot('nautilus.png', { maxDiffPixelRatio: 0.02 });
});

for (const [label, viewport] of [
  ['a computer', { width: 1280, height: 800 }],
  // Tall enough for the Ornament tab to need no scroll bar
  ['a large screen', { width: 1440, height: 900 }],
  ['a phone', { width: 390, height: 844 }],
])
  test(`the title and the tab buttons stay in place when the tab changes, on ${label}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    const top = () => page.evaluate(() => document.querySelector('.tabs').getBoundingClientRect().top);
    // The width of the panel and the lines of the title, in both languages (a short tab
    // without a scroll bar must not widen the panel and rewrap the title)
    const layout = () =>
      page.evaluate(
        () => `${document.getElementById('sidebar').clientWidth} ${document.querySelector('.brand h1').getBoundingClientRect().height}`,
      );
    for (const lang of ['en', 'es']) {
      await page.evaluate((l) => /** @type {HTMLElement} */ (document.querySelector(`.sidebar [data-lang=${l}]`)).click(), lang);
      const seen = new Set();
      for (const tab of ['shape', 'ornament', 'pigment']) {
        await page.evaluate((t) => /** @type {HTMLElement} */ (document.querySelector(`.tabs [data-tab=${t}]`)).click(), tab);
        await page.waitForTimeout(100);
        seen.add(await layout());
      }
      expect([...seen], lang).toHaveLength(1);
    }
    const click = (tab) => page.evaluate((t) => /** @type {HTMLElement} */ (document.querySelector(`.tabs [data-tab=${t}]`)).click(), tab);
    for (const [from, to] of [
      ['shape', 'ornament'],
      ['ornament', 'pigment'],
      ['pigment', 'shape'],
      ['pigment', 'ornament'],
    ]) {
      await click(from);
      // The buttons near the top of the panel (of the window, on a phone), the tab scrolled below them
      await page.evaluate(() => {
        const s = document.getElementById('sidebar');
        const scroller = getComputedStyle(s).overflowY === 'visible' ? document.scrollingElement : s;
        scroller.scrollTop += document.querySelector('.tabs').getBoundingClientRect().top - 12;
      });
      const before = await top();
      await click(to);
      await page.waitForTimeout(100);
      expect(Math.abs((await top()) - before), `${from} → ${to}`).toBeLessThan(1);
    }
  });
