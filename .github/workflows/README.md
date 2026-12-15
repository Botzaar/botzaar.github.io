# GitHub Actions

| Workflow | What it does | When it runs |
| --- | --- | --- |
| `codeql.yml` | Scans JavaScript and TypeScript in `screens/`, `state/`, and `core/`. | Every push and pull request, and Mondays at 03:00 UTC. |
| `playwright.yml` | Runs two signup smoke checks against staging at 414 × 736. | Every push and on demand. |
| `lint.yml` | Runs ESLint and checks Prettier formatting without writing files. | Every push and pull request, and on demand. |
| `bump-pins.yml` | Sets staging's module and bundle cache keys to match the current files. Writes staging files. | On demand. |
| `format-once.yml` | Applies Prettier to the app source and selected configuration. Writes files. | On demand. |
| `journey.yml` | Runs the longer browser journey against staging by default and saves test evidence. | After the Pages workflow completes, or on demand. |

The [onboarding migration recipe](../../_archive/workflows/onboard-v3.yml.txt) is an inactive reference. Do not rerun it as a build: it would overwrite newer onboarding code.
