# DevOps: ui-package

**Date:** 2026-12-12

## Pipeline
- **CI** (`.github/workflows/ci.yml`, pull requests and main): `npm ci`, `npm run check`, Storybook
  build, axe sweep in Chrome (light and dark). Read-only permissions.
- **Release** (`.github/workflows/release.yml`, main only): `npm run check`, then changesets/action.
  With pending changesets it opens a "Version packages" PR (version bump and CHANGELOG). Merging that PR
  publishes to npm with provenance and tags the release.
- **Dependabot**: actions monthly, npm weekly (React Aria grouped).

## Making a release
1. With the change: `npm run changeset` (patch, minor or major, and one line for the changelog).
2. Merge to main. The workflow opens or updates "Version packages".
3. Merge "Version packages". The workflow publishes.
The first release is already described: `.changeset/first-release.md` (0.0.0 → 0.1.0).

## Owner setup before the first publish (only the owner can do these)
1. npm: create the org **emilirgi** (free for public packages), with 2FA on the account.
2. npm: create a granular access token with read and write on the `@emilirgi` scope only.
3. GitHub: create the public repository **emilirgi18/ui** and add the token as the secret `NPM_TOKEN`.
   Turn on Dependabot alerts and private vulnerability reporting.
4. Push: `git remote add origin git@github.com:emilirgi18/ui.git && git push -u origin main`.
5. Merge the "Version packages" PR to publish 0.1.0.
6. After it is on npm: add a trusted publisher in the package's npm settings (GitHub Actions,
   `emilirgi18/ui`, `release.yml`). Then add a step that updates npm to 11.5.1 or later, remove
   `NPM_TOKEN` from the workflow and delete the token.

## Rollback
npm versions cannot be replaced. For a bad release:
1. `npm deprecate @emilirgi/ui@<bad> "Broken: use <fixed>"`.
2. Revert or fix on main with a patch changeset, then merge "Version packages".
Unpublish only within 72 hours and only if nothing depends on it.
Consumers on `^0.1.0` take patches automatically.

## The portfolio (first consumer)
- Branch `feat/ui-package` in vercel-web-revamped, not pushed. It installs
  `vendor/emilirgi-ui-0.0.0.tgz`, which Vercel can build from the branch as it is.
- After 0.1.0 is on npm: `npm install @emilirgi/ui@^0.1.0`, `git rm -r vendor`, `npm run build`,
  run the tasteskill gate, then merge into main.

## Not set up
- Storybook hosting (GitHub Pages or Vercel): the owner's choice; `npm run build-storybook` outputs
  `storybook-static/`.
