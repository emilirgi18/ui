# Security review: @emilirgi/ui v1 (0.1.0 candidate)

**Date:** 2026-12-12 · **Verdict:** Pass, with two owner actions before the first publish

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | Dependencies | `npm audit`: 0 vulnerabilities (runtime and dev) | — | Pass |
| 2 | CI/CD | Actions were referenced by moving tags in a job holding the npm token | Medium | Fixed: pinned to SHAs (69ae0bf); Dependabot keeps them current |
| 3 | CI/CD | Pull-request CI uses `pull_request` (not `_target`), `contents: read`, no secrets | — | Pass |
| 4 | Credentials | Publishing relies on a long-lived `NPM_TOKEN` | Medium | Owner action: granular token scoped to `@emilirgi/ui`, 2FA, then trusted publishing and delete the token |
| 5 | Tarball | 181 files: dist, bin, README, LICENSE, package.json. Scanned for the owner's email, local paths, `.10x` and kit files: none | — | Pass |
| 6 | Licensing | The unlicensed tasteskill kit is not in the repo or package; dependencies are MIT/Apache-2.0 | — | Pass |
| 7 | Injection | No raw HTML, `eval` or `Function`; content is React nodes; external links `noopener noreferrer` | — | Pass |
| 8 | URLs | `href` passes through; React 19 blocks `javascript:` URLs | Low | Documented for consumers |
| 9 | CSP | Inline `style` attributes need `style-src 'unsafe-inline'` | Low | Documented in README |
| 10 | Privacy | No telemetry or requests; Storybook telemetry off | — | Pass |
| 11 | CLI | `ui-contrast` reads named files, parses colours without evaluating code, writes nothing | — | Pass |

Owner actions: finding 4, and creating the npm org and GitHub repository (devops).
