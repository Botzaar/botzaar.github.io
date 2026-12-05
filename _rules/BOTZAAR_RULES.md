# BOTZAAR — rules, checklist, decisions log

Read this file before changing anything in the app. Run the checklist before every push to prod.
`_rules/` is excluded from the GitHub Pages build (Jekyll ignores `_` paths), so it is not served.

Last updated: build v399, Dec 5 2026.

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
- Badge rules: the BOTZAAR wordmark badge for his own handle; Pi badge for Pi-linked members who leave the toggle on.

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

## 4. Open items / not yet answered
- Who posts the 17:44 office events with his key (sender line will tell, if the sender sets `from`).
- Rotating his office key is the fallback way to find the sender.
- Followers/Following badge verification on a member who has a badge.
