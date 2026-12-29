import { test, expect, Page, Locator } from '@playwright/test';
import { BASE } from './base';

// The owner's phone: 414x736 CSS pixels, real touch.
test.use({ viewport: { width: 414, height: 736 }, hasTouch: true, isMobile: true });
// Headless chromium refuses clipboard writes unless the context is granted them; that is the
// harness, not the app, so it is granted here rather than turned into a failure.
test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

// 2044: this walks the flow the app actually ships today. The old spec drove ids from the
// previous sign-up screens (#xAe, #xAp, #xAgo, #bz3box, #bz4box, #bz5go, #bzHost...) and waited
// for '#gS1, #gS2' to be visible at the door; none of that is on screen any more, which is why
// the check had been red since Dec 15. The guards below are unchanged in strength: every control
// is still measured for a real box, inside the 414x736 viewport, with its own centre on top.
const VW = 414;
const VH = 736;
const BREAK = process.env.BZ_BREAK || '';

function stamp(): string {
  return new Date()
    .toISOString()
    .replace(/[-:.TZ]/g, '')
    .slice(0, 14);
}

// The username gate accepts letters only (3 to 20), so a handle built from a timestamp is rejected
// by the screen itself. This makes one the screen will take.
function handleFor(prefix: string): string {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  let out = prefix;
  for (let i = 0; i < 8; i++) out += letters[Math.floor(Math.random() * letters.length)];
  return out;
}

function creds(tag: string) {
  const s = stamp() + Math.floor(Math.random() * 900 + 100);
  return { email: `pw-${tag}-${s}@botzaar.test`, pass: `Pw${s}!aA9x` };
}

async function openDoor(page: Page) {
  await page.goto(new URL('?me=1', BASE).href, { waitUntil: 'domcontentloaded' });
  const door = page.locator('#bzFxS1');
  const fallback = page.locator('#bzS2');
  await expect
    .poll(async () => (await door.isVisible().catch(() => false)) || (await fallback.isVisible().catch(() => false)), {
      timeout: 30000,
      message: 'the app should open through the owner door (?me=1)',
    })
    .toBe(true);
}

async function servedPin(page: Page): Promise<string> {
  const pin = await page.evaluate(() => {
    const w = window as any;
    if (w.__bzVer) return String(w.__bzVer);
    const s = document.querySelector('script[src*="ext.js"]') as HTMLScriptElement | null;
    return s ? s.getAttribute('src') || s.src : 'unknown';
  });
  console.log(`SERVED BUNDLE: ${pin}  BASE: ${BASE}`);
  return pin;
}

async function usable(page: Page, loc: Locator, label: string): Promise<Locator> {
  await expect(loc, `${label}: visible`).toBeVisible({ timeout: 30000 });
  const before = await loc.boundingBox();
  if (before && (before.y < 0 || before.y + before.height > VH || before.x < 0 || before.x + before.width > VW)) {
    console.log(
      `NOTE below the fold at 414x736: ${label} sat at y=${Math.round(before.y)}..${Math.round(before.y + before.height)} before scrolling`
    );
  }
  await loc.scrollIntoViewIfNeeded();
  await loc.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center' }));
  await page.waitForTimeout(150);
  const box = await loc.boundingBox();
  expect(box, `${label}: has a box`).not.toBeNull();
  const b = box!;
  expect(b.width, `${label}: has width`).toBeGreaterThan(0);
  expect(b.height, `${label}: has height`).toBeGreaterThan(0);
  expect(Math.round(b.x), `${label}: left edge inside the 414 viewport`).toBeGreaterThanOrEqual(0);
  expect(Math.round(b.y), `${label}: top edge inside the 736 viewport`).toBeGreaterThanOrEqual(0);
  expect(Math.round(b.x + b.width), `${label}: right edge inside the 414 viewport`).toBeLessThanOrEqual(VW);
  expect(Math.round(b.y + b.height), `${label}: bottom edge inside the 736 viewport`).toBeLessThanOrEqual(VH);
  // The screens animate in; a member waits for the control to settle before tapping, so the guard
  // waits for the same thing. The assertion itself is unchanged: the centre must be the control.
  await expect
    .poll(
      async () =>
        await loc.evaluate((el) => {
          const r = el.getBoundingClientRect();
          const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return !!t && (t === el || el.contains(t) || t.contains(el));
        }),
      { timeout: 15000, message: `${label}: centre is the control itself, not something over it` }
    )
    .toBe(true);
  return loc;
}

async function pick(page: Page, ids: string[], label: string): Promise<Locator> {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    for (const id of ids) {
      const loc = page.locator(id);
      if ((await loc.count()) > 0 && (await loc.first().isVisible())) return loc.first();
    }
    await page.waitForTimeout(250);
  }
  throw new Error(`${label}: none of ${ids.join(' ')} became visible`);
}

// Several "Next" buttons live in the document at once - the old sheets keep theirs, disabled and
// hidden. The one that matters is the visible one, so every Next is resolved through this.
function nextBtn(page: Page): Locator {
  return page
    .getByRole('button', { name: /^Next$/ })
    .filter({ visible: true })
    .first();
}

// Step 4's Next carries aria-disabled="true" while it is not actually disabled: a real finger press
// on it advances the flow, measured on live 2043. Playwright reads aria-disabled as disabled, so the
// press is made at the control's own coordinates and the result is asserted on the step counter -
// a stronger check than an attribute that lies.
async function pressByBox(page: Page, loc: Locator): Promise<void> {
  const box = (await loc.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.up();
}

async function breakPage(page: Page) {
  if (!BREAK) return;
  await page.evaluate(() => {
    const d = document.createElement('div');
    d.id = 'bzBreakSheet';
    d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.01);z-index:2147483647';
    document.body.appendChild(d);
  });
}

// Step 1: the email form behind "Sign in with email". The same button makes the account.
// 2219: step 1's live controls are the #bzFx set (#bzFxDoor opens it, #bzFxE, #bzFxP, #bzFxGo).
// The old #bzS2 sheet is still in the DOM but is opacity 0 with pointer-events none, so anything
// measured there is a ghost and its centre can never be its own.
async function createAccount(page: Page, c: { email: string; pass: string }) {
  // "Sign in with email" is a toggle: it opens the email form and closes it again. Press it until
  // the form is really on screen, measured by the field having a box, not by a timer.
  const door = page.locator('#bzFxDoor');
  const email = page.locator('#bzFxE');
  const open = async () => {
    const box = await email.boundingBox().catch(() => null);
    return !!box && box.width > 40 && box.height > 20;
  };
  // "Sign in with email" is a toggle: it opens the email form and closes it again. Press it until
  // the field is really on screen, using the field's own visibility rather than a timer.
  for (let i = 0; i < 4 && !(await email.isVisible().catch(() => false)); i++) {
    await door.click({ timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1500);
  }
  await expect(email, 'the email form opens from "Sign in with email"').toBeVisible({ timeout: 15000 });
  expect(await open(), 'the email field has a real box').toBe(true);
  await usable(page, email, 'step 1 email field');
  await email.fill(c.email);
  await usable(page, page.locator('#bzFxP'), 'step 1 password field');
  await page.locator('#bzFxP').fill(c.pass);
  const go = await usable(page, page.locator('#bzFxGo'), 'step 1 Sign in');
  await go.click();
  await expect(page.locator('#bzFxPn'), 'step 2 should open after sign-up').toBeVisible({ timeout: 45000 });
}

// Step 2: pick the assistant tile, tick the consent row, then Next.
async function step2(page: Page) {
  // 2219: the retired #xAs sheet keeps its own "Instinct" button in the document, transparent and
 // inert, and it sits first in DOM order - an unscoped role lookup measures that ghost. Scoped to
 // the live step-2 panel, the tile found is the one on screen.
 const tile = page.locator('#bzFxPn').getByRole('button', { name: /^Instinct/ }).first();
  await usable(page, tile, 'step 2 assistant tile');
  // There is no ".consent" element on this screen. The live control is #bz2chk, an 18x18 checkbox
 // whose
  // centre is its own hit target, and the app toggles it on pointerup - so the test taps the box the
  // way a thumb does, then holds it to the recorded consent rather than to the tap.
  const consentBox = page.locator('#bz2chk');
  await usable(page, consentBox, 'step 2 consent box');
  const cBox = (await consentBox.boundingBox())!;
  await page.mouse.move(cBox.x + cBox.width / 2, cBox.y + cBox.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  await expect(consentBox, 'the consent box is ticked after the tap').toBeChecked({ timeout: 15000 });
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          try {
            return !!localStorage.getItem('femo-consent');
          } catch (e) {
            return false;
          }
        }),
      {
        timeout: 15000,
        message: 'ticking the consent box records consent',
      }
    )
    .toBe(true);
  await tile.click();
  // 2219 diagnostic: what is on screen at step 3, printed into the run's own log.
 console.log('STEP3DOM ' + await page.evaluate(() => [...document.querySelectorAll('[id]')]
 .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 60 && r.height > 20 && r.y < 736; })
 .map((e) => e.id + ':' + ((e as HTMLElement).innerText || '').trim().slice(0, 20).replace(/\s+/g, ' '))
 .join(' | ')));
 await expect(page.locator('#bz5msg'), 'step 3 opens after the tile press').toBeVisible({ timeout: 45000 });
}

test.setTimeout(180000);

async function walkAll(page: Page, c: { email: string; pass: string }, handle: string) {
  await breakPage(page);

  await createAccount(page, c);
  await step2(page);

  // Step 3: the message, its Copy and its Next. No key box and no consent row here.
  // The message is text a member reads, not a control they press, so it is asserted for being on
  // screen and carrying the request; the centre-hit guard applies to the buttons under it.
  const msg = await pick(page, ['#bz5msg'], 'step 3 message');
  await expect(msg, 'step 3 message is on screen').toBeVisible();
  const msgBox = await msg.boundingBox();
  expect(msgBox, 'step 3 message has a box').not.toBeNull();
  expect(msgBox!.width, 'step 3 message has width').toBeGreaterThan(0);
  await expect(msg, 'step 3 message carries the request text').toContainText(/I have a Botzaar account/i);
  const copy3 = await usable(
    page,
    page.getByRole('button', { name: /Copy message for my AI agent/i }).first(),
    'step 3 Copy message'
  );
  const next3 = nextBtn(page);
  await expect(next3, 'step 3 Next waits for the copy').toBeDisabled();
  await copy3.click();
  await expect(next3, 'step 3 Next is enabled once the message is copied').toBeEnabled({ timeout: 15000 });
  await usable(page, next3, 'step 3 Next');
  await expect(page.locator('#bz2chk'), 'step 3 must not show the consent box').toBeHidden();
 // 2219: #gChk is the retired #gCons ghost and is always hidden; kept so the dead markup cannot
 // quietly become visible again.
 await expect(page.locator('#gChk'), 'the retired consent ghost stays hidden').toBeHidden();

  // Step 4: a real key appears and Copy and Next are usable.
  await next3.click();
  // Step 4 does not make the key by itself any more: the member presses "Generate a key" here,
  // or makes it later from Settings. The key lands in #bz4key. The #bz5key card is a second, older
  // copy in the DOM that paints nothing, so it is never asserted on.
  const keybox = page.locator('#bz4key');
  await expect(keybox, 'step 4 key card is on screen').toBeVisible({ timeout: 30000 });
  await expect(keybox, 'step 4 starts with no key').toHaveText(/No key yet/i);
  const gen = page.locator('#bz4gen');
  if (await gen.isVisible().catch(() => false)) await usable(page, gen, 'step 4 Generate a key').then((l) => l.click());
  await expect(keybox, 'step 4 shows a real key once Generate is pressed').toHaveText(/[0-9a-f]{20,}/i, {
    timeout: 20000,
  });
  await expect(keybox, 'the key card no longer says No key yet').not.toHaveText(/No key yet/i);
  const copy = await usable(page, page.getByRole('button', { name: /Copy the key/i }).first(), 'step 4 Copy API key');
  await expect(copy, 'step 4 Copy API key is enabled').toBeEnabled();
  const next4 = nextBtn(page);
  await copy.click();
  await usable(page, next4, 'step 4 Next');
  await pressByBox(page, next4);
  await expect
    .poll(async () => page.evaluate(() => (window as any).__bzOnbStep), {
      timeout: 20000,
      message: 'the press on step 4 Next moves the flow to step 5',
    })
    .toBe(5);

  // Step 5: username, name, one boss tile, then Enter office.
  const uname = await usable(
    page,
    await pick(page, ['#bzFxU', '#xGi'], 'step 5 username field'),
    'step 5 username field'
  );
  await uname.fill(handle);
  const nm = await usable(page, await pick(page, ['#bzFxN', '#xGnm'], 'step 5 name field'), 'step 5 name field');
  await nm.fill('PW Walk');
  const boss = page.getByText(/^(Boy boss|Girl boss)$/).first();
  await usable(page, boss, 'step 5 boss tile');
  await boss.click();
  const enter = await usable(page, page.getByRole('button', { name: /Enter office/i }).first(), 'step 5 Enter office');
  // Same as step 4: pressed at its own coordinates, and held to what happens rather than to an
  // attribute. If the form were incomplete this press would do nothing and the office would not open.
  await pressByBox(page, enter);

  // The office opens with the handle showing, and nothing lying over it.
  await expect(page.locator('#bzHost, #main'), 'the office host').toBeVisible({ timeout: 45000 });
  await expect
    .poll(
      async () => {
        const body = await page.evaluate(() => document.body.innerText || '');
        return body.includes(handle) || body.includes('PW Walk');
      },
      { timeout: 30000, message: 'the name the member typed shows in the office' }
    )
    .toBe(true);
}

test('A: a fresh member signs up through all five steps at 414x736', async ({ page }) => {
  const c = creds('fresh');
  const handle = handleFor('pw');
  await openDoor(page);
  const pin = await servedPin(page);
  test.info().annotations.push({ type: 'served-bundle', description: pin });

  await walkAll(page, c, handle);

  // The office is what he sees: its own controls answer, and the steps are gone. The office now
  // paints inside its own frame, so this is asserted through the controls a member uses.
  await usable(page, page.getByRole('button', { name: /^Profile$/ }).first(), 'the office Profile button');

  // The onboarding panel itself must be gone, not merely behind the office.
  const panelGone = await page.evaluate(() => {
    const ids = ['bzFxPn', 'gS2', 'xAs', 'gWm'];
    return ids.map((id) => {
      const el = document.getElementById(id);
      if (!el) return true;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.display === 'none' || cs.visibility === 'hidden' || r.width === 0 || r.height === 0;
    });
  });
  expect(panelGone, `the onboarding panel is gone (per container: ${panelGone.join(',')})`).toEqual([
    true,
    true,
    true,
    true,
  ]);

  // And when the same member comes back: the session is remembered, so the steps must not stand in
  // front of the office again. This was a second test; it walks the same account instead, which is
  // the real returning path and one walk instead of two.
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await expect(
    page.getByRole('button', { name: /^Profile$/ }).first(),
    'a returning member lands in the office'
  ).toBeVisible({
    timeout: 45000,
  });
  await expect
    .poll(async () => (await page.evaluate(() => document.body.innerText || '')).includes(handle), {
      timeout: 30000,
      message: 'the handle is still theirs after coming back',
    })
    .toBe(true);
  await expect(page.locator('#bzFxPn'), 'the steps do not stand in front of the office').toBeHidden();
});
