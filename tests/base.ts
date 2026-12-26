// Where the signup walk runs.
//
// The check must exercise the app we actually ship, so it always walks staging. The workflow's
// BZ_BASE used to point at the canary, and the canary has been stale for weeks: it serves a bundle
// from before the five-step screens, so every walk failed there for a reason that had nothing to do
// with the app. That variable is ignored on purpose. BZ_BASE_OVERRIDE exists for a deliberate
// one-off run somewhere else; nothing in CI sets it.
export const BASE = process.env.BZ_BASE_OVERRIDE || 'https://botzaar.github.io/staging/';
