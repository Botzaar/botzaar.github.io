// Mobile smoke test: the production tree has to load at 414x736 without throwing.
// It runs against a plain static server of the tree being merged, so it tests the
// code being merged and not whatever happens to be live.
import { test, expect } from '@playwright/test';

const BASE = process.env.BZ_BASE || 'http://127.0.0.1:8080/';
const BREAK = process.env.BZ_BREAK === '1';

test.use({
  viewport: { width: 414, height: 736 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
});

test('the office loads at 414x736 and throws nothing', async ({ page }) => {
  const thrown = [];       // uncaught exceptions: always fatal
  const consoleErrors = []; // console.error that is not a network complaint
  const localFailures = []; // our own files failing to load: fatal
  const externalFailures = []; // Firebase / worker unreachable from CI: logged only

  page.on('pageerror', (e) => thrown.push(e.message));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/Failed to load resource/i.test(t)) return;
    consoleErrors.push(t);
  });
  page.on('response', (r) => {
    if (r.status() < 400) return;
    (r.url().startsWith(BASE) ? localFailures : externalFailures).push(r.status() + ' ' + r.url());
  });
  page.on('requestfailed', (r) => {
    const url = r.url();
    (url.startsWith(BASE) ? localFailures : externalFailures).push('failed ' + url + ' ' + (r.failure()?.errorText || ''));
  });

  let navigations = 0;
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) navigations++;
  });

  const response = await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(10000);

  if (BREAK) {
    // Only used by the manual break-control run, to prove the gate goes red.
    await page.evaluate(() => {
      throw new Error('break control: the gate must go red');
    });
  }

  const state = await page.evaluate(() => {
    const text = document.body ? document.body.innerText : '';
    return {
      card: !!document.querySelector('#gS1'),
      wall: /building|under maintenance/i.test(text),
      title: document.title,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });

  console.log('status', response && response.status());
  console.log('state', JSON.stringify(state));
  console.log('navigations', navigations);
  console.log('external (logged only)', JSON.stringify(externalFailures.slice(0, 6)));

  expect(thrown, 'uncaught exceptions while loading:\n' + thrown.join('\n')).toEqual([]);
  expect(consoleErrors, 'console errors while loading:\n' + consoleErrors.join('\n')).toEqual([]);
  expect(localFailures, 'files from this build failed to load:\n' + localFailures.join('\n')).toEqual([]);
  expect(response && response.status(), 'the page itself did not load').toBeLessThan(400);
  expect(page.viewportSize(), 'not the 414x736 mobile viewport').toEqual({ width: 414, height: 736 });
  expect(state.innerWidth, 'the mobile viewport meta did not take effect').toBeLessThanOrEqual(415);
  // Every module of this build must carry ?v=<build number>. pin-assets.mjs writes them
  // from build.json; a build that ships without re-pinning leaves devices on an old bundle,
  // so this fails the gate instead of waiting to be noticed.
  //
  // Only this site's own .js and .css count. Static files (icons, manifest.json) keep their
  // own ?v= and never change with the build, and third-party SDK urls carry their own
  // versions - the first version of this check counted them and failed on Firebase's ?v=107.
  {
    const fs = await import('node:fs');
    const build = JSON.parse(fs.readFileSync('build.json', 'utf8')).build;
    const modules = await page.evaluate(() => {
      const urls = [...document.querySelectorAll('script[src],link[href]')]
        .map((el) => el.getAttribute('src') || el.getAttribute('href') || '')
        .filter((u) => /\.(js|css)(\?|$)/i.test(u));
      return urls
        .map((u) => ({ u, abs: new URL(u, location.href) }))
        .filter((x) => x.abs.origin === location.origin)
        .map((x) => ({ path: x.abs.pathname, v: x.abs.searchParams.get('v') }));
    });
    expect(modules.length, 'the page carries no local module urls').toBeGreaterThan(0);
    const wrong = modules.filter((m) => m.v !== String(build));
    expect(
      wrong.map((m) => m.path + '?v=' + m.v),
      'local modules are not pinned to build ' + build,
    ).toEqual([]);
  }
  expect(state.card || state.wall, 'neither the sign-in card nor the wall rendered').toBe(true);
  expect(state.scrollWidth, 'page scrolls sideways at 414px').toBeLessThanOrEqual(state.innerWidth + 1);
  // The app does one deliberate self-reload on a cold first visit (it keeps a
  // first-visit mark). Two navigations is that. A reload loop shows up as many more.
  expect(navigations, 'the page reloaded itself in a loop').toBeLessThanOrEqual(2);
});
