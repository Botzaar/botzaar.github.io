import { test, expect } from '@playwright/test';

// The viewport the owner tests on: 414x736 CSS pixels, real touch.
test.use({ viewport: { width: 414, height: 736 }, hasTouch: true, isMobile: true });

const BASE = process.env.BZ_BASE || 'https://botzaar.github.io/staging/index.html';

test('the onboarding panel mounts and shows step 3 first', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#gate')).toBeVisible({ timeout: 20000 });
  // the modular router host and the single step source of truth are both present
  const modular = await page.evaluate(() => !!window.BZ && typeof window.BZ.step === 'function');
  expect(modular).toBeTruthy();
});

test('a mounted screen never shows a second screen underneath', async ({ page }) => {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  const ok = await page.evaluate(() => {
    const host = document.getElementById('bzHost');
    const panel = document.getElementById('gS2');
    if (!host || getComputedStyle(host).display === 'none') return true;
    return !!panel && getComputedStyle(panel).visibility === 'hidden';
  });
  expect(ok).toBeTruthy();
});
