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
    const err = (r.failure() && r.failure().errorText) || '';
    // A request the page cancels itself is not a failed load: the gate aborts its own
    // __maint read after 2.5s, and a navigation the page starts cancels whatever was in
    // flight. Those come back as net::ERR_ABORTED. Anything that fails on its own -
    // refused, unresolvable, timed out, blocked, or a 4xx/5xx above - still fails here.
    if (err === 'net::ERR_ABORTED') return;
    (url.startsWith(BASE) ? localFailures : externalFailures).push('failed ' + url + ' ' + err);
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
  // A build that ships without re-pinning its modules leaves devices on an old bundle, so
  // this fails the gate instead of waiting to be noticed. pin-assets.mjs rewrites every
  // local ?v= from build.json; this checks that it was run for this build.
  //
  // The rule is about the versions that are there: every local .js and .css that carries a
  // ?v= must carry this build's number. Urls with no ?v= at all are not counted here - the
  // page has one such stylesheet (styles/app.css) and pinning it is a page change of its
  // own - and third-party urls are ignored, because the icons, manifest.json and the
  // Firebase SDK carry their own versions that never follow the build.
  {
    const fs = await import('node:fs');
    const build = JSON.parse(fs.readFileSync('build.json', 'utf8')).build;
    const pinned = await page.evaluate(() => {
      return [...document.querySelectorAll('script[src],link[href]')]
        .map((el) => el.getAttribute('src') || el.getAttribute('href') || '')
        .filter((u) => /\.(js|css)(\?|$)/i.test(u) && /[?&]v=/.test(u))
        .map((u) => ({ u, abs: new URL(u, location.href) }))
        .filter((x) => x.abs.origin === location.origin)
        .map((x) => x.abs.pathname + '?v=' + x.abs.searchParams.get('v'));
    });
    expect(pinned.length, 'no local module carries a version, so nothing was pinned').toBeGreaterThan(0);
    const wrong = pinned.filter((u) => !u.endsWith('?v=' + build));
    expect(wrong, 'local modules are not pinned to build ' + build).toEqual([]);
  }
  expect(state.card || state.wall, 'neither the sign-in card nor the wall rendered').toBe(true);
  expect(state.scrollWidth, 'page scrolls sideways at 414px').toBeLessThanOrEqual(state.innerWidth + 1);
  // The app does one deliberate self-reload on a cold first visit (it keeps a
  // first-visit mark). Two navigations is that. A reload loop shows up as many more.
  expect(navigations, 'the page reloaded itself in a loop').toBeLessThanOrEqual(2);
});

// 2220: the wall is its own case, and it is checked the way a person meets it. The first test
// accepts "card or wall", which is how a build that dropped the wall for the sign-in card passed
// the gate and reached production. This one reads the site state the page will read, then asserts
// the matching outcome - and on a closed site it also hit-tests the sign-in at its own centre, so a
// sheet that is merely covered, or that re-shows itself behind the wall later in the boot, cannot
// pass: hit-testing is the only check that asks what a person can actually touch.
test('the wall matches site.json', async ({ page }) => {
  const fs = await import('node:fs');
  let site = {};
  try { site = JSON.parse(fs.readFileSync('site.json', 'utf8')); } catch (e) { site = {}; }
  const priv = site.private === true;
  const mode = String(site.mode || '');
  const res = await page.goto(BASE + '?cb=wall', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(12000);
  const state = await page.evaluate(() => {
    const t = (document.body.innerText || '').replace(/\s+/g, ' ');
    const vis = (sel) => {
      const e = document.querySelector(sel);
      if (!e) return false;
      const c = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return c.display !== 'none' && c.visibility !== 'hidden' && Number(c.opacity) > 0 && r.width > 40 && r.height > 20;
    };
    const cx = Math.round(window.innerWidth / 2);
    const cy = Math.round(window.innerHeight / 2);
    const top = document.elementFromPoint(cx, cy);
    const hit = {
      x: cx,
      y: cy,
      topId: top ? (top.id || top.tagName) : null,
      inWall: !!(top && top.closest && top.closest('#bzMaint2085')),
      inSheet: !!(top && top.closest && top.closest('#bzFxS1,#bzFxDoor,#gS1')),
    };
    const wordEl = document.querySelector('#bzMaint2085 .bzWord');
    const fontFam = wordEl ? getComputedStyle(wordEl).fontFamily : '';
    const silkReady = document.fonts ? document.fonts.check('40px SilkB') : false;
    return {
      text: t.slice(0, 200),
      wall: /building|under construction|maintenance/i.test(t),
      signIn: /sign in with/i.test(t) || vis('#bzFxDoor') || vis('#gS1') || vis('#bzFxS1'),
      hit: hit,
      fontFam: fontFam,
      silkReady: silkReady,
    };
  });
  console.log('wall-case site.json=' + JSON.stringify(site) + ' state=' + JSON.stringify(state));
  expect(res && res.status(), 'the page itself did not load').toBeLessThan(400);
  if (priv || mode === 'building' || mode === 'maintenance') {
    expect(state.signIn, 'site.json says the site is closed, but the sign-in is visible:\n' + state.text).toBe(false);
    expect(state.wall, 'site.json says the site is closed, but no wall is on screen:\n' + state.text).toBe(true);
    expect(state.hit.inSheet, 'site.json says the site is closed, but the middle of the screen hit-tests into the sign-in (' + state.hit.x + ',' + state.hit.y + ' topmost is ' + state.hit.topId + ')').toBe(false);
    expect(state.hit.inWall, 'site.json says the site is closed, but the middle of the screen is not the wall (' + state.hit.x + ',' + state.hit.y + ' topmost is ' + state.hit.topId + ')').toBe(true);
    expect(/SilkB/i.test(state.fontFam), 'the wall lost its SilkB face - computed font is "' + state.fontFam + '"').toBe(true);
    expect(state.silkReady, 'the SilkB face is not loaded for the wall').toBe(true);
  } else {
    expect(state.wall, 'site.json says the site is open, but a wall is on screen:\n' + state.text).toBe(false);
  }
});
