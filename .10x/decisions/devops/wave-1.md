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
