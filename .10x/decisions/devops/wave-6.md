# DevOps: wave-6

**Date:** 2026-12-14

## Pipeline
No change to the workflows. 17 new stories join the Storybook build and the axe sweep (141 stories
in all, light and dark), and two new size lines (`OnThisPage`, the wave 6 server-safe parts) join
`npm run size`. The `/site` line's limit is 55 kB, by the owner's decision. `check:full` is green
locally, so CI should pass on the push.

## Release
- `wave-6-site-variants.md` (minor) joins the wave 4 and wave 5 changesets: **0.3.0 → 0.4.0**, the
  one release for the three waves (owner's choice).
- `wave-6` is a fast-forward of `origin/main` (`6117220`) and of local `main` (`9068f9d`, which holds
  the spec and phases 1–3, unpushed): then W0–W5 and the phase 4–6 state commits.
- With the owner's word: fast-forward `main` to `wave-6` and push → CI and Release run → Release
  updates the open "Version packages" PR (#7) to include wave 6.
- **Publishing 0.4.0 is merging #7**, a separate decision for the owner after the push: Release
  then publishes through trusted publishing and tags `v0.4.0`.

## Rollback
Before publishing there is nothing to roll back: npm stays at 0.3.0, and a revert on `main` drops
the changeset from the Version PR. After 0.4.0: `npm deprecate @emilirgi/ui@0.4.0` with a reason
and fix forward with a patch changeset. Wave 6 renames and removes nothing; its CSS is scoped to
its own slots (geometry against `main` checked), so going back needs no migration in an app that
doesn't use the new parts.
