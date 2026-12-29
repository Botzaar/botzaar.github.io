import { defineConfig } from '@playwright/test';

// 2219: only the specs under tests/ run. A stale copy of the signup walk still lives at
// staging/tests/signup.spec.ts and points at the retired canary (Build 773), so with the default
// testDir Playwright picked it up on every push and ran a walk that could never pass.
export default defineConfig({ testDir: './tests' });
