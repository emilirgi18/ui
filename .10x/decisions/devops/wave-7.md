# DevOps: wave-7

**Date:** 2026-12-20

## Pipeline
No change to the workflows. 16 new stories join the Storybook build and CI's story sweep (axe in
light and dark and the four browser guards). Four size lines join `npm run size`: `/dates` (90 kB),
DatePicker alone (75), Booking alone (52) and the raised `/site` line (58), all by the owner's
decisions. check-dist now also fails when `@internationalized/date`'s range differs from React
Aria's. `npm run check` is green locally.

## Release
- `wave-7-dates-and-booking.md` (minor): **0.4.0 → 0.5.0**. The new `./dates` export is additive;
  nothing is renamed or removed.
- `wave-7` is a fast-forward of local `main` (`8cf5648`, the 0.4.0 state commit, unpushed), which is
  a fast-forward of `origin/main`: 18 commits in all.
- With the owner's word: fast-forward `main` to `wave-7` and push → CI and Release run → Release
  opens the "Version packages" PR for 0.5.0.
- **Publishing 0.5.0 is merging that PR**, a separate decision for the owner: Release then
  publishes through trusted publishing with provenance and tags `v0.5.0`.
- Dependabot's PR #8 (dev dependencies) is separate; it rebases on `main` after the push.

## Rollback
Before publishing: npm stays at 0.4.0, and a revert on `main` drops the changeset. After 0.5.0:
`npm deprecate @emilirgi/ui@0.5.0` with a reason and fix forward with a patch. Existing parts keep
their props and geometry (423 views identical to `main` except the events story's three new
wrapper boxes, laid exactly over the old lines), so going back needs no migration for an app that
doesn't use the new parts.
