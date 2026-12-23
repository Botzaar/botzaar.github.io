# Page five: the username / Botzaar name / avatar sheet, and the five-page flow around it

Taken 16 December 2026 at 03:57 EET, from the staging build that was live at that moment,
commit `4b7786d` on `main` of Botzaar/botzaar.github.io.

This is the sheet Femo was looking at when he asked for it to be preserved: the last step of
sign-up, showing the username field, the Botzaar name field, "Your avatar (pick one)" with
Boy boss and Girl boss, and the button that reads "Enter office 🎉". He could not tell whether
what he was looking at was production's sheet or staging's, so both are described below.

## What is in here

- `stage-gsi-index.html` - the staging shell: the boot screen, the cover, and the script tags
  that load the flow.
- `stage-gsi-ext.js` - carries the sheet's own markup and its save handler: the `#xGate` panel
  with `#xGi` (username), `#xGnm` (Botzaar name), `#xFb` / `#xFg` (Boy / Girl), and `#xGb`
  (the button that reads "Enter office 🎉" once the flow has reached it).
- `stage-gsi-bz-five.js` - the five-page overlay: choose assistant, copy the message, the key,
  and the page that hands over to the sheet above.
- `stage-gsi-bz-signup.js` - decides whether a member is new (the steps) or existing (the office).

## Is this in production?

Yes. Production's own files in this repository - the root `index.html`, `ext.js` and
`bz-five.js` - carry the same sheet and the same five-page flow. Production is currently
serving its maintenance/building screen, so the sheet is not reachable there right now, but
the code is the same code. There is no staging-only copy of this sheet.

## How to restore this exact state

Copy the four files back over `stage-gsi/` (the names map directly: `stage-gsi-index.html`
to `stage-gsi/index.html`, and so on) and push to `main`. Nothing else is needed: these are
the complete files, not fragments.
