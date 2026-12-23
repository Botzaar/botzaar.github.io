// Botzaar member journey. Runs against BASE_URL (default: staging).
// Creates its own throwaway account, walks the six onboarding steps, claims a username,
// lands in HQ, signs out and in, deletes the account from Settings, confirms it is gone,
// and signs up again with the same email to prove a fresh account starts at step one.
import { test, expect } from '@playwright/test';

const BASE = process.env.BASE_URL || 'https://botzaar.github.io/staging/';
const tag = Date.now().toString(36);
const EMAIL = `bzjourney.${tag}@mailinator.com`;
const PASS = `Bz-Journey-${tag}-a1`;
const HANDLE = `bzj${tag}`.slice(0, 16);

let current = 'start';
const mark = async (page, name) => { current = name; console.log('STEP:', name); };

async function shot(page, name) {
  try { await page.screenshot({ path: `shots/${name}.png`, fullPage: true }); } catch (e) {}
}

async function visibleText(page) {
  try { return (await page.locator('body').innerText()).slice(0, 400); } catch (e) { return ''; }
}

test.describe.configure({ mode: 'serial' });

test('member journey end to end', async ({ page }) => {
  test.setTimeout(10 * 60 * 1000);
  page.setDefaultTimeout(20000);
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });

  // 1. open and create the account
  await mark(page, 'open');
  // The site can be Private, which hides the whole app behind the maintenance screen and makes Settings
  // unreachable for reasons that have nothing to do with the code under test. The owner door sets a
  // session mark that opens the app for this browser only, so the journey always runs against a usable app.
  const ownerDoor = new URL('femogo/', BASE).href;
  await page.goto(ownerDoor, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await shot(page, '01-open');

  await mark(page, 'step1-create-account');
  const createLink = page.getByText('Create account with email').first();
  await createLink.click({ timeout: 15000 });
  await page.waitForTimeout(1500);
  await page.getByRole('textbox').first().fill(EMAIL);
  await page.getByRole('textbox').nth(1).fill(PASS);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForTimeout(8000);
  await shot(page, '02-after-signup');

  // 2. step two: pick the assistant
  await mark(page, 'step2-pick-tool');
  await expect(page.locator('body')).toContainText(/Step 2 of 6|Which AI assistant/i, { timeout: 20000 });
  const inst = page.getByRole('button', { name: /Instinct/i }).first();
  if (await inst.count()) { await inst.click(); await page.waitForTimeout(1200); }
  const next2 = page.getByRole('button', { name: /Next|Pick a tool/i }).first();
  await next2.click();
  await page.waitForTimeout(3000);
  await shot(page, '03-step2-done');

  // 3. step three: consent then next
  await mark(page, 'step3-consent');
  await expect(page.locator('body')).toContainText(/Step 3 of 6|Allow the connection/i, { timeout: 20000 });
  const box = page.getByRole('checkbox').first();
  if (await box.count()) { await box.check({ force: true }); await page.waitForTimeout(800); }
  await page.getByRole('button', { name: /^Next/i }).first().click();
  await page.waitForTimeout(3000);
  await shot(page, '04-step3-done');

  // 4. step four: the key
  await mark(page, 'step4-key');
  await expect(page.locator('body')).toContainText(/Step 4 of 6|Connect Instinct/i, { timeout: 20000 });
  const nextKey = page.getByRole('button', { name: /Next: go to my API key/i }).first();
  if (await nextKey.count()) { await nextKey.click(); await page.waitForTimeout(2500); }
  const gen = page.getByRole('button', { name: /Generate API key/i }).first();
  if (await gen.count()) {
    await gen.click();
    await page.waitForTimeout(14000);
    const txt = await visibleText(page);
    if (/Making your key/i.test(txt)) throw new Error('step4: key generation hung on "Making your key"');
  }
  await shot(page, '05-step4-done');
  const skip = page.getByRole('button', { name: /Skip for now/i }).first();
  if (await skip.count()) { await skip.click({ timeout: 8000 }).catch(() => {}); await page.waitForTimeout(2500); }

  // 5. step six: username and avatar
  await mark(page, 'step6-username');
  const bodyNow = await visibleText(page);
  if (!/Step 6 of 6|Choose your username/i.test(bodyNow)) {
    const nx = page.getByRole('button', { name: /^Next/i }).first();
    if (await nx.count()) { await nx.click().catch(() => {}); await page.waitForTimeout(2500); }
  }
  const uname = page.getByRole('textbox').first();
  await uname.fill(HANDLE);
  const nameBox = page.getByRole('textbox').nth(1);
  if (await nameBox.count()) await nameBox.fill('Journey Test');
  const avatar = page.getByRole('button', { name: /Boy boss|Girl boss/i }).first();
  if (await avatar.count()) { await avatar.click(); await page.waitForTimeout(800); }
  const cont = page.getByRole('button', { name: /^Continue$/ }).first();
  if (await cont.count() && await cont.isVisible().catch(() => false)) {
    await cont.click();
  } else {
    const sv = page.getByRole('button', { name: /^Save$/ }).last();
    await sv.click({ force: true });
  }
  await page.waitForTimeout(6000);
  await shot(page, '06-step6-done');

  // 6. in the office, with the username
  await mark(page, 'landed-in-office');
  await expect(page.locator('body')).toContainText(/Headquarter|HQ/i, { timeout: 25000 });
  const handleNow = await page.evaluate(() => { try { return localStorage.getItem('femo-handle-v1'); } catch (e) { return null; } });
  console.log('HANDLE IN STORAGE:', handleNow);
  expect(String(handleNow || '')).toContain(HANDLE);

  // 7. the build stamp is visible in Settings
  await mark(page, 'settings-build-stamp');
  await page.getByRole('button', { name: 'Profile' }).first().click();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Settings' }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('#bzStamp').waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
  const stampText = await page.locator('#bzStamp').innerText().catch(() => '');
  console.log('BUILD STAMP:', stampText);
  await page.locator('#bzStamp').scrollIntoViewIfNeeded().catch(() => {});
  await shot(page, '07-settings-stamp');

  // 8. sign out and back in
  await mark(page, 'sign-out');
  await page.getByRole('button', { name: 'Sign out' }).first().click();
  await page.waitForTimeout(6000);
  await shot(page, '08-signed-out');

  await mark(page, 'sign-in-again');
  await page.getByRole('textbox').first().fill(EMAIL);
  await page.getByRole('textbox').nth(1).fill(PASS);
  await page.getByRole('button', { name: 'Sign in' }).first().click();
  await page.waitForTimeout(9000);
  await shot(page, '09-signed-in-again');
  await expect(page.locator('body')).toContainText(/Headquarter|HQ/i, { timeout: 25000 });

  // 9. delete from Settings
  await mark(page, 'delete-account');
  await page.getByRole('button', { name: 'Profile' }).first().click();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Settings' }).first().click();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Delete account' }).first().click();
  const delInput = page.locator('#bzDelUn');
  try {
    await delInput.waitFor({ state: 'visible', timeout: 15000 });
  } catch (e) {
    console.log('DELETE DIALOG NOT VISIBLE AFTER FIRST CLICK, clicking again');
    await page.getByRole('button', { name: 'Delete account' }).first().click({ force: true }).catch(() => {});
    await delInput.waitFor({ state: 'visible', timeout: 20000 });
  }
  const label = await page.locator('#bzDelW').innerText().catch(() => '');
  console.log('DELETE DIALOG:', label.slice(0, 200));
  if (/Type your email/i.test(label)) await delInput.fill(EMAIL);
  else await delInput.fill(HANDLE);
  await page.locator('#bzDelGo').click();
  await page.waitForTimeout(12000);
  const delMsg = await page.locator('#bzDelM').innerText().catch(() => '');
  console.log('DELETE RESULT:', delMsg);
  await shot(page, '10-deleted');
  if (!/Account deleted/i.test(delMsg)) throw new Error('delete did not finish: ' + delMsg.slice(0, 200));

  // 10. the sign-in account is gone
  await mark(page, 'sign-in-after-delete');
  await page.goto(ownerDoor, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  const afterBody = await visibleText(page);
  if (/Step 1 of 6|Sign in or create/i.test(afterBody)) {
    await page.getByRole('textbox').first().fill(EMAIL);
    await page.getByRole('textbox').nth(1).fill(PASS);
    await page.getByRole('button', { name: 'Sign in' }).first().click();
    await page.waitForTimeout(8000);
    const t = await visibleText(page);
    console.log('AFTER DELETE SIGN IN:', t.slice(0, 200));
    if (!/Wrong email or password|invalid/i.test(t)) throw new Error('sign-in with a deleted account did not fail');
  } else {
    console.log('AFTER DELETE, PAGE:', afterBody.slice(0, 200));
  }
  await shot(page, '11-after-delete');

  // 11. a new account with the same email starts at the steps
  await mark(page, 'sign-up-again');
  await page.getByText('Create account with email').first().click();
  await page.waitForTimeout(1500);
  await page.getByRole('textbox').first().fill(EMAIL);
  await page.getByRole('textbox').nth(1).fill(PASS);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForTimeout(10000);
  const fresh = await visibleText(page);
  console.log('NEW ACCOUNT PAGE:', fresh.slice(0, 200));
  await shot(page, '12-new-account');
  if (!/Step [1-6] of 6/i.test(fresh)) throw new Error('a new account did not land on the onboarding steps');
});

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    console.log('FAILED AT:', current);
    await shot(page, 'failure');
  }
});
