import { test, expect } from '@playwright/test';

// The viewport the owner tests on: 414x736 CSS pixels, real touch.
test.use({ viewport: { width: 414, height: 736 }, hasTouch: true, isMobile: true });

const BASE = process.env.BZ_BASE || 'https://botzaar.github.io/staging/';

// The site can sit behind the Building screen. The owner door opens the app for this browser only.
async function open(page) {
  await page.goto(new URL('femogo/', BASE).href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(4000);
}

test('the modular step source of truth is loaded', async ({ page }) => {
  await open(page);
  const modular = await page.evaluate(() => !!(window as any).BZ && typeof (window as any).BZ.step === 'function');
  expect(modular).toBeTruthy();
});

test('a mounted screen never shows a second screen underneath', async ({ page }) => {
  await open(page);
  const ok = await page.evaluate(() => {
    const host = document.getElementById('bzHost');
    const panel = document.getElementById('gS2');
    if (!host || getComputedStyle(host).display === 'none') return true;
    return !!panel && getComputedStyle(panel).visibility === 'hidden';
  });
  expect(ok).toBeTruthy();
});
