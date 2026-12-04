# BOTZAAR — rules, checklist, decisions log

Read this file before changing anything in the app. Run the checklist before every push to prod.
`_rules/` is excluded from the GitHub Pages build (Jekyll ignores `_` paths), so it is not served.

Last updated: build v347, Dec 4 2026.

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
12. **Look at your own screenshots before you report or push** (required, not optional). Open every screen you changed, take a screenshot, and read it: numbers and labels on the same line as their siblings, equal spacing, no cut or wrapped text, icon placement, RTL direction, and the same screen in Arabic and in English at 390 wide. Say in the report what you looked at and what you saw. A measurement (rects, computed styles) is not a substitute for looking; it is how you confirm what you saw.
13. **Check the page actually renders, not only that the tab lit.** After a tap, measure the panel (width and height above zero and `checkVisibility()` true). A page inside a hidden container lights the tab and shows nothing.

11. **Counters and private profiles**: as a second member, a public profile shows real numbers; a private profile shows real numbers with the projects locked (lock icon next to the project count, no names list, no projects); a member whose app has not run since the counters shipped shows `-`, never `0`.

---

## 3. Decisions log (newest first)

- **v360** Private profile, seen by a non-follower: real numbers (projects, followers, following), name/bio/projects hidden, projects area locked with the lock icon next to the project count, and the followers/following numbers do not open the names list there. Settings copy corrected to match.
- **v359/v358** The project count (`pcnt`) is written by the member's own app into `profileCounts` beside the follower counts, and only when the count is known; a missing count shows `-`, never `0`.
- **v356** Another member's counters must be read with a collection query on `profileCounts`; a direct `getDoc` of someone else's document is refused by the rules.
- **v355** Counters mirrored to `profileCounts/{uid}` (owner-only write, signed-in read), so any signed-in member can read them without opening `publicProfiles`.
- **v354** Follower/following counts denormalised on the member's own profile doc; unknown counts show `-`.
- **v353** Profile counts read the same follow store as the lists.
- **v352/v351** Pi gate: wordmark intact, one Arabic Pi-only line, no Google wording, Arabic placeholders.
- **v350** One build line in Settings, `حفظ` typo fixed, Arabic sign-in errors, Arabic notification lines, Arabic report summary.
- **v349** Find is its own page; capture-phase listeners ignore the Find and bell buttons; tapping a tab always closes Find and lights only that tab.
- **v348** The highlighted employee chip follows the employee being shown (`__bzFocusSync`), so the strip and the header cannot disagree; no cut-off words.
- **rules 9:41pm Dec 4** Femo published the rules that add `match /profileCounts/{uid}` (signed-in read, owner-only write). Before that, another member's counters were unreadable, which is what made the numbers look wrong.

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
