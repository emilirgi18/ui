# DevOps: wave-1

**Date:** 2026-12-12

## Pipeline
No workflow changes. CI already runs `check:full`, so the six new story files join the Storybook
build and the axe sweep on their own, and the two new size-limit lines join `npm run size`. The
sweep's retry (W5) lives in `scripts/a11y-stories.mjs`, which CI runs.

## Release
- `.changeset/wave-1.md` (minor) sits beside `first-release.md` (minor). `changeset status` folds
  them into one bump, **0.0.0 → 0.1.0**, with both entries in the changelog. The spec's "0.2.0"
  only applies if 0.1.0 had been published first; it has not.
- `wave-1` is 10 commits ahead of `main` and `main` has nothing it lacks: a fast-forward.
- There is no remote yet (the owner's setup in `devops/ui-package.md` is still open).

## Getting it to npm (the owner's call; nothing is pushed or published)
1. Merge: `git checkout main && git merge --ff-only wave-1`, or push `wave-1` and open a pull request
   once the repository exists, so CI runs on GitHub first. The pull request is the better route:
   CI then checks the merge in a clean machine.
2. Finish the owner setup from `devops/ui-package.md` (npm org and token, GitHub repository, secret).
3. Push `main`; the release workflow opens "Version packages" (0.1.0); merging it publishes.

## Rollback
Before publishing: do not merge `wave-1`; `main` stays at v1. After: as in `devops/ui-package.md`
(deprecate, fix forward with a patch changeset). Wave 1 renames and removes nothing, so a consumer
on 0.1.0 never needs a migration to go back to a v1-only build.

## How 0.1.0 actually shipped (2026-12-12)
- **GitHub Actions** were blocked: the account was locked over an unpaid April invoice. The owner
  added a card; Actions run again (CI on main green, including the axe sweep).
- **npm no longer accepts authenticator-app (TOTP) 2FA**; new 2FA is a security key or passkey only.
  The owner set up a passkey.
- **The Release workflow could not publish:** with no 2FA on the account npm answered 403; once 2FA
  was on, the token without "bypass 2FA" got EOTP. npm is restricting bypass tokens for publishing
  anyway, so a token in CI is not a lasting route.
- **0.1.0 was published from the owner's machine** (`npm publish --provenance=false`, approved with
  the passkey on the phone): version commit `0125dc8`, no provenance on this one version.
- **Trusted publishing (ADR-011):** `release.yml` is ready for it (no token, no `registry-url`,
  npm `^11.5.1` before the publish step). The owner adds the trusted publisher on npm: package
  settings → Trusted publishing → GitHub Actions, user `emilirgi18`, repository `ui`, workflow
  `release.yml`, no environment (set by the owner, 2026-12-12; `npx npm@11 trust list @emilirgi/ui`
  shows it after a passkey approval). The next release (0.1.1) proves it; then delete the `NPM_TOKEN`
  secret and its token on npm. Until it works, a release is a manual, passkey-approved publish.
- **Trust check without a release:** Actions → Release → Run workflow runs only the `trust-check`
  job (pushes still run only `release`). It swaps the run's OIDC identity for an npm publish token
  the way `npm publish` does and reports whether npm granted it; the token is masked and never used.
  It must live in `release.yml`, the workflow npm trusts. Run it after changing the npm setting.
  First run 2026-12-12 (48930585335): npm granted the token (HTTP 201), nothing in the log.
- **Dependabot PRs (reviewed 2026-12-12):** #1 `actions/checkout` 7.0.1 and #3 `actions/setup-node`
  7.2.0 merged (CI green; Node 24 runtime, no change we rely on). #2 `changesets/action` 2.1.2 was
  replaced by our own commit: v2 renames `publish`/`title`/`commit` to
  `publish-script`/`pr-title`/`commit-message` (merged unchanged, releases would silently stop),
  ignores the `GITHUB_TOKEN` env (uses its `github-token` input, default the run's token) and drops
  `.npmrc` handling (trusted publishing only). #4 closed: TypeScript 7 is outside typescript-eslint's
  range (< 6.1), `@types/node` stays on Node 22's major; `dependabot.yml` now skips majors of both.
