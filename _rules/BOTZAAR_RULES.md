# BOTZAAR — rules, checklist, decisions log

Read this file before changing anything in the app. Run the checklist before every push to prod.
`_rules/` is excluded from the GitHub Pages build (Jekyll ignores `_` paths), so it is not served.

Last updated: build v472, Dec 5 2026.

---

## 1. Hard rules Femo has stated

### Accounts and sign-in
- One account per person. Pi, Google and username sign-in must all open the SAME account once linked.
- **Linking is permanent and one-time.** No unlink anywhere. Confirm once ("This can't be undone"), then show "Pi is linked" / "Google is linked" and disable the button.
- **One linking place only**: Settings → Account Links (Link Pi, Show Pi badge, Link Google). No second Pi card anywhere.
- The sign-in field takes **email or username**, plain `jack` and `@jack` both work. Hint text: "Email or username".
- Inside Pi Browser: Sign in, then Continue with Pi, then nothing else — **no Google button there**. In Safari: Sign in, then Google, and **no Continue with Pi** (it cannot work outside Pi Browser).
- No email-verification banner or gate. Never block an action on emailVerified. (Only the optional "Find me by email" switch asks for a verified address, and says so on its own row.)
- Accepting a friend request must **not** create a follow back. "Follow back" is only ever the user's own tap.

### Profile, social
- Profile is the person: photo, Botzaar name, @username, badge, projects. No account plumbing (no verify banner, no linking cards) on Profile.
- Followers / Following rows: **name on top, @username under it, photo (or robot), Pi badge next to the NAME on the same line** — and only when that member's "Show Pi badge" is on.
- Badge rules: the BOTZAAR wordmark badge for his own handle; Pi badge for Pi-linked members who leave the toggle on. The two never appear side by side: while the Pi badge is on it takes the wordmark's place in the same spot, and when it is off the wordmark comes back. Femo confirmed this swap is intended (5 Dec 2026); do not stack them.
- **One source for the badge**: the member's public record (`publicProfiles.piBadge`) is the only field that decides it, because that is what every other viewer reads. The owner's own page follows it too (v468-v471). The first paint uses the last known choice cached on the device, so the badge never shows one state and then swaps to the other while the page settles.
- **The badge never moves the name**: wordmark and coin both live in the same slot (`.bdgx` on the profile header, the name span on the card) with one fixed 8px gap. A coin appended anywhere else in the name row is wrong; v470 moves strays back into the slot.

### Office / HQ
- **Employee names are the user's, fixed, and saved on the account.** They must survive sign-in, sign-out, account switch, new build, cache clear. Never reset to defaults.
- The custom employee list (order, additions) is the user's too, same rules.
- Ruby holds the **Algomhoria Scan** work.
- Boss is always listed first; the API employee shows "stand by" when idle.
- **Two ways for an agent to connect:** the Firestore POST endpoint with the key, or the MCP link `https://botzaar-mcp.femotest1.workers.dev/mcp/<key>` (tools `send_status`, `read_office`). The MCP link carries the key in its path, so treat it as a secret: never render it on screen, only copy it when the user taps.
- **The connect panel has one picker, nine options, and shows nothing before a pick** (v400). Instinct -> the standing-instruction block with the API message and POST endpoint (kept behind a switch, never deleted). The other eight (Claude Code, Cursor, VS Code/Copilot, ChatGPT, Gemini CLI, Codex, Devin/Windsurf, Zed) -> the MCP link line for that tool plus the copy button. No default selection; the panel resets to nothing when closed.
- **Logos sit next to each tool name, in their own brand colours, never tinted or monochrome** (Simple Icons, inlined SVG, no hotlinking, on a small white tile so they read on the dark panel). Instinct has no public logo: use the neutral outlined-square mark.
- **Task distribution is automatic.** Each task from the Instinct feed gets its own employee, chosen from the staff list (never Boss, never the API employee): a free desk first, then the least loaded. A task keeps its employee while it is active, and the desk frees when the task finishes. A task written `Name: text` goes to that employee. Distribution must be computed, never faked or spread by hand.
- Nothing in the user's office is written, renamed or deleted by us without asking.

### Bottom bar and navigation
- **Exactly one tab is lit at any time.** Find opens over the page you are on; the page's tab stays lit; tapping any tab closes Find.
- Refresh keeps the page you were on.
- Golden ratio for every size, without being told.

### Ways of working
- Free options only unless he approves a spend.
- Screenshots must come from the account being discussed. A QA-account screenshot must be labelled as a test account, never presented as his view.
- Never write to Femo's own account (uid w4MIjWy7tubfZfU3sxnapdK1GSy1, handle femo) without him.
- Do not flip product-wide defaults without asking.
- Every change applies to all languages with the same layout.
- (stated 2026-12-04, 11:30pm) Arabic in Botzaar is Modern Standard Arabic (فصحى), never Egyptian colloquial. Applies to every Arabic string: buttons, notes, notifications, settings, lists, empty states, dialogs, toasts, error messages. Verify screens by touch.
- (stated 2026-12-04) Every user-facing string exists in all 10 languages. A new English string is not done until the other nine are added. Statements about data handling (Privacy, How to connect) must keep exactly the English claims: nothing added, nothing dropped.
- Prod stays untouched until Femo says yes (ارفع) for that specific release.
- (stated 2026-12-04, 11:58pm) The brand name stays "Botzaar" in English, in Latin letters, inside Arabic text (never بوتزار). Same for all languages.

---

## 2. Pre-push checklist (prod)

Run all of it on the staging build first. Report the result with every prod push.

1. **Load**: page opens, served pin matches the build being pushed (`var cur='NNN'` and `ext.js?v=NNN`), no console errors.
2. **Sign in**: email sign-in works; plain username works; `@username` works; wrong password shows a clear error; sign out and back in keeps the account.
3. **Pi Browser view** (`?pimode=1`): Sign in + Continue with Pi only, no Google; heading does not promise Google.
4. **Safari view**: Sign in + Google only, no Continue with Pi.
5. **Settings**: one Account Links block; Pi/Google states read from the account; badge switch shows the stored value and does not flicker (sample the button text twice, must be identical); no Unlink anywhere; no email-verify block.
6. **Profile**: no verify banner, no linking card; name, @username, counts correct.
7. **Followers and Following**: open both from a profile; rows show name, @username, photo, badge next to the name only when enabled; no blank overlay, no console error.
8. **Office**: employee names as saved; the list loads; a rename survives sign-out/sign-in; the sender line shows when an event carries one.
9. **Bottom bar**: tap each tab; exactly one lit; open Find from search and tap another tab — Find closes, the tapped tab is lit.
10. **Rollback ready**: keep the previous prod `index.html` + `ext.js` copy (e.g. `/downloads/w/prod-<build>-backup/`) and know the last good commit.

---

## 3. Decisions log (newest first)

- **v386** Brand name "Botzaar" kept in English inside every Arabic string.
- **v385** How to connect page in all 10 languages.
- **v384** Privacy page body in the other eight languages (it, fr, es, pt, ru, zh, ko, hi), same claims as English. zh, ko, hi not yet read by a native speaker.
- **v383** Privacy page body and delete button in Arabic (MSA).
- **v382** Project card labels (Comments, by, Created) in Arabic.
- **v381** Whole-app Arabic converted to MSA (about 180 strings across i18n.js, ext.js, index.html).
- **v380/v379** Public-projects block, Block and Stop dialogs translated in all languages; profile counters update in place after a follow change.
- **v347** The Pi linked state is read from the value the record writes ("@username"), never from the English words "not linked", so the card is right in every language.
- **v472** Badge: one slot, one 8px gap, strays moved back into the slot (staging).
- **v471/v470/v469/v468** Badge single source (publicProfiles.piBadge) with a device cache for the first paint, so the badge cannot flip from the wordmark to the coin after the page paints; a switch toggle in the session is never overridden.
- **v444** (live on prod, 5 Dec) One badge only in the name row: the switch state is read from the member's own record (the one the switch writes), so the Pi coin and the BOTZAAR wordmark can never both render. On: coin in the wordmark's spot. Off: wordmark only.
- **v443** A self-check removes any second badge (wordmark or coin) from the name row and from the public profile card.
- **v440** (superseded by v444) Badge slot back to the swap behaviour after a brief side-by-side attempt.
- **v346** One "Show Pi badge" row: the old PI NETWORK badge row stays inside the hidden card instead of being moved into the Pi card.
- **v345** The build number sits at the top of Settings (it was at the very bottom), so a stale page is easy to spot.
- **v344** Every string in Settings > Account Links is in all nine languages. One writer sets each text and translates it at once, so no timer repaints English over a translation (this was what made the Pi card show the old one-line text on v343). The service worker fetches with no-store, so a reload always reaches the network.
- **v341** Sender line in the employee card (`from <sender>`), Account Links no longer flickers, Pi badge sits after the name and respects `piBadge`.
- **v340** Office events show their sender; Account Links buttons only repaint on change.
- **v339** Fix: follower lists crashed (helper out of scope) — blank overlay on prod for ~40 min.
- **v338** Pi Browser heading no longer mentions Google.
- **v337** Google button removed inside Pi Browser.
- **v336** Pi block owns its badge switch; linked Pi shows "Pi is linked" from the account record.
- **v335** Pi badge switch styling inside Account Links.
- **v334** One Pi place: old PI NETWORK card hidden, no Unlink, Pi's SDK button hidden outside Pi Browser.
- **v333** Employee names never stashed away on sign-in/account switch (root cause of the names reverting).
- **v332** Employee names and custom list saved on the account (`users/{uid}`), merged on load, local names are the seed.
- **v331** No forced tab highlight: the page's tab stays lit, Find closes on tab tap.
- **v330** One active tab; capture-phase close of Find.
- **v329** Followers/Following rows with name, @username, photo, badge.
- **v328** Removed the duplicate Pi button I had added.
- **v326** Email-verification notice removed everywhere.
- **v325** Sign in with email or username.
- **v323** Account Links in Settings (Pi + Google, one-time confirm), verify notice moved to Settings.
- **v322** Find no longer opens the Timeline underneath it.
- **v321/v320** Find tab highlight and navy background.
- **v319/v318** Link Pi card; Pi links to the signed-in account; Botzaar name follows the account.
- **v317** No verify gate for `.invalid` (Pi) addresses.
- **v316** Accepting a friend request no longer creates a follow back.

- **v472** Badge has one source: the member's public record (`publicProfiles.piBadge`), the same field every other viewer reads. First paint uses the last choice cached on the device so it never swaps after paint. Any Pi coin outside the badge slot is moved into it; both states use one 8px gap. A session toggle is never overridden (`__bzBadgeTouched`). Prod v472.
- **v471** Session badge toggle is never pulled back by the reconcile.
- **v470** One badge slot with one gap; stray coins moved in.
- **v469** Badge reconciles against the public record at load.
- **v468** Badge single source + device cache (the flip fix).
- **v467** Settings shows the real build number; a stale tab reloads itself.
- **v466** Scrollbars hidden (the light 4px strip on the left in RTL).
- **v465** Repaired the malformed html rule from v464; prod.

- **v476** Coin size is a CSS rule, not an inline style: the badge sweep re-inserts the coin every 400ms, so an inline size is dropped with the old element (v475 shipped 13px because of it). Prod: coin 18px, gap 8px, 30s/150 samples all coin. Commit fd3c517.
- **v475** One badge decision for both writers: the 1.5s name-row repaint and the 400ms badge sweep now ask for the same badge, so the profile badge stops alternating (measured: repaint at 1500ms wrote the wordmark, sweep at 400ms put the coin back). Own row only; the public record no longer overrides the owner's page. Coin sized to the pill height (18px, was 13px), same 8px gap. Staging.
- **v474** Same fix without the DOM watcher that froze the page in v473.

- **v477** The three HQ tiles are buttons: Running -> employees list, Needs you -> Waiting for you, Done today -> Done today. Each scrolls its section into view and marks it. Staging only (not pushed). Prod v476 still has dead tiles.

## 3b. Badge: why the coin cannot be switched on (found 5 Dec, prod v472)
The deployed `publicProfiles` rules only allow these fields: handle, uid, name, bio, ts, fig, photo, pub, robotColour, pc. `piBadge` is not among them, so every write of it is rejected (`permission-denied`, confirmed live from a signed-in QA member). The app's switch writes `users/{uid}.data.piBadge` (accepted) and `publicProfiles/{uid}.piBadge` (rejected), which is why the switch state and the rendered badge disagreed and flipped. The prepared fix is `build/rules-v14.html` (adds piUid, piUser, piAt, piBadge); it needs a paste in the Firebase console under Femo's account. Until then the badge holds the wordmark for every member and the switch saves nothing publicly.

## 4. Open items / not yet answered
- Who posts the 17:44 office events with his key (sender line will tell, if the sender sets `from`).
- Rotating his office key is the fallback way to find the sender.
- Followers/Following badge verification on a member who has a badge.

## v478-v480: the Done sheet keeps finished history (staging only, not prod)
- The Done sheet reads `window.__bzDoneItems`. Before v478 the app published only what the live feed held at that moment: today's finished items plus older ones whose `ts` passed `validTs`, which accepted a number only (`typeof t==='number' && t>1e12`). Firestore Timestamp objects and ISO strings failed it, so those finished items were dropped and nothing was kept per day.
- v478 appends a block to `ext.js` (marker `bz-done-log-v1`): a device log in `localStorage` (`bz-done-log-v1`, cap 3000) merged with the live list through a getter/setter on `window.__bzDoneItems`; `harvest()` runs every 2.5 s and persists anything the app publishes plus `LIVE.doneObj` and `LIVE.ev` finished events; `nudge()` opens the sheet on today, or on the newest day that has items.
- v479 makes `harvest()` also persist whatever list the app last published (`liveRaw`), not only the live feed. Without it, an item that reached the sheet but not `LIVE` was never saved.
- v480 adds `window.bzAnyTs()` in `ext.js` and uses it for the Done list and `hhmm()` in `index.html`: it accepts a number, a numeric string, an ISO string, `{seconds,nanoseconds}`, `{_seconds}` and `toMillis()`, keeps the same upper bound (`now+302000`), and converts second-precision values. Past-day items in the feed now reach the calendar instead of being silently dropped.
- The green corner number on the sheet is the row count for the selected day; the footer is the total over all days.
- Still staging. Prod stays v476 until Femo says ارفع.
- v481 normalizes stored entries both on `load()` and inside `merged()`. A stored entry can arrive with any timestamp shape; without this, `+x.ts||0` collapsed every such item onto 1970-1-1 and the strip showed one bucket instead of one per day.
- Test evidence (staging v481, 390 wide): a device log with 9 finished items on 2026-11-30, 12-1, 12-2, 12-3, 12-4, 12-5 renders as dots on all six chips, the sheet opens on today, and clicking Thursday 3 December shows its 2 rows (09:15, 15:00) with the corner count 2 and the footer `10 بندًا خلال 6 يوم`.

## v482-v484: the ten languages (staging only, not prod)
- Ten languages are offered by the settings grid: ar, en, it, fr, zh, ko, hi, ru, pt, es. The engine is `window.__bzI18N.D[lang][englishString]`, an exact-string dictionary applied to text nodes, placeholders, aria-labels and titles. There is no plural handling.
- Before v482 Arabic was the only complete language: 77 English strings existed only in ar and fell back to English in the other eight (agent states, Headquarter (HQ), PEOPLE/POSTS/PROJECT/PI NETWORK, the profile privacy block, the API-key onboarding, all five notification sentences). "More", "Previous week", "Next week" and the live status line were missing in every language including ar.
- v482 appends the 77 + 3 missing strings (639 translated pairs) to `i18n.js` as one IIFE block; v483 moves the live status line and the relative-time units into the dictionary (`QUIET_LAST`, `QUIET_NONE`, `MIN_AGO`, `H_AGO`, `D_AGO`, read through `bzU()` in index.html) and makes `fmtT` pass the page language to `toLocaleString` instead of only for Arabic; v484 fixes the ternary v483 broke.
- Lesson: after editing `index.html` run a parse check on every inline script before pushing. `node -e "const h=require('fs').readFileSync('index.html','utf8');[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((x,i)=>{try{new Function(x[1])}catch(e){console.log(i,e.message)}})"`. v483 shipped `lastT:bzU(...)` instead of `lastT?bzU(...)` and the app would not boot; the staging check caught it, nothing reached prod.
- Audit method that found it: drive each view (office, timeline, search, notifications, profile, settings, done sheet, done-empty, report, done-by-day) and compare every visible text node, button label, aria-label, placeholder and title against the English baseline slot by slot. Posts, names and emails are content, not defects. Also measure scrollWidth vs clientWidth for clipping.
- Still open on staging: notifications and toasts were not re-opened after v484; settings sub-sections and the connect/API-key screens were checked from the dictionary only.

## v485-v491: toasts, per-account office, Edit profile frame (staging only, prod v484)
- v485: 24 toast/error strings x 9 languages appended to i18n.js; `__bzToast`, `err2`, the Pi `msg` and the `acSet` wrapper now look strings up in the dictionary (they bypassed it before). Composed strings with error codes stay English on purpose.
- v486: employee renames (`femo-empn-v1`,`femo-empo-v1`) added to CLK so they sync to `users/<uid>` like every other office key. Adding a localStorage key to CLK is the whole per-account persistence job: `wr()`/`persist()` already trigger `cloudPush`. Per-member names, never shared.
- v487: Edit profile avatar carries the controls: camera button on the RIGHT edge (photo picker), robot button on the LEFT edge (colour popover). "Change photo" button and the inline swatch row removed. Bottom padding `calc(130px + env(safe-area-inset-bottom,0px))` on all long pages against the fixed tab bar (his iPhone 8 Plus clipping report).
- v488: pixel-art frame ring (`__bzPixRing`, a 24x24 crisp-edges SVG ring as a background div `.pxR`, inset -13px) replaces the smooth `box-shadow` ring on the profile header and the public profile preview. The popover writes `femo-framecol-v1` (the FRAME colour, his naming - the ring takes it, not the robot); `femo-robocol-v1` still colours the robot itself. New optional Email address field: `femo-email-v1`, shown under the @username as a mailto link only when set, never derived from the sign-in provider. Both keys in CLK. "Frame colour" and "Email address" translated into the nine languages.
- v489: the older 8-dot `ppCs` profile colour row was still being moved into Edit profile - removed; colours only via the avatar robot button.
- v490: two verification finds: the email line needed `order:3` to sit under the @username in the flex header, and a pre-existing bug meant the avatar robot never rendered for accounts without a photo (paintHead ran before `__bzRobotImg` was defined at ext.js:1247 and cached the empty state in `r.__k`; fixed by setting `__k` only after a successful render).
- v491: the Frame colour popover is in flow under the avatar (order:1, static), pushing the header down instead of covering text; the overlay buttons moved 9-11px outward so the ring stays visible.
- Verified at 390 wide on staging, signed in as a QA member: ring renders pixel-chunky, popover label translates (seen in Russian), picks repaint live, wipe-localStorage + reload restores frame colour, email and renames from the account doc.

## v492-v494
- Avatar frame ring is one cell wide. Left avatar button shows the small robot face, not a letter.
- Camera button, robot button and Frame colour popover exist only in Edit profile (`#pp.editing`). Profile view and public preview show the framed avatar with nothing tappable.
- cloudPush uses setDoc merge so a session missing keys locally can no longer wipe them from the account doc.
- v495: handles, emails and Pi usernames are bidi-isolated (LTR) so Arabic UI shows @karim, not karim@.
- v500: frame thickness is one constant, __bzRingCfg.grid in ext.js (96 = hairline, chosen by Femo; 72 mid, 48 old).
- v501: Robot colour row (separate from Frame colour). Picking a robot colour stores the photo in femo-photo-bak-v1 (CLK) and blanks femo-photo-v1 with '' (never removeItem, merge sync cannot delete keys); a photo tile restores it.
