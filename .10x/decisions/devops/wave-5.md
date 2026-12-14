# DevOps: wave-5

**Date:** 2026-12-14

## Pipeline
No change. 12 new stories join the Storybook build and the axe sweep (124 stories in all, light and
dark), and two new size lines (Gallery, ContactForm) join `npm run size`. The `/site` line's limit
is 52 kB, by the owner's decision. `check:full` is green locally, so CI should pass on the push.

## Release
- `wave-5-site-variants.md` (minor) joins wave 4's changeset: still **0.3.0 → 0.4.0**, shipped once
  after wave 6 (owner's choice: three waves, one release).
- `wave-5` is a fast-forward of `origin/main` (`1d503f0`): the spec and phases 1–3 (four commits
  made on `main`, unpushed), W1–W4, and the phase 4–6 state commits.
- With the owner's word: fast-forward `main` to `wave-5` and push → CI and Release run → Release
  updates the open "Version packages" PR (#7) to include wave 5. **Leave #7 open** until wave 6 is
  merged; merging it publishes. Nothing is published from wave 5 alone.

## Rollback
Before publishing there is nothing to roll back: npm stays at 0.3.0, and a revert on `main` drops
the changeset from the Version PR. After 0.4.0: `npm deprecate @emilirgi/ui@0.4.0` with a reason
and fix forward with a patch changeset. Wave 5 renames and removes nothing; every default lays
out as on `main` (geometry checked), so going back needs no migration in an app that doesn't use
the new props or parts.
