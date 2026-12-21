# DevOps: wave-9

**Date:** 2026-12-21

## Pipeline
No change to the workflows. 18 new stories join the Storybook build and CI's story sweep (axe in
light and dark and the browser guards). New size lines in `npm run size`:
- ProductHeader (49 kB), Cart with OrderSummary (37), RatingInput (27), BeforeAfter (24), ScrollRow
  (23), Locations (13);
- the server-safe shop and place parts (15);
- `/site` raised to 100 kB for the wave by the owner (97.2 built).

check-dist now counts any `useX(` call as a hook. `npm run check` is green locally (646 tests).

## Release
- `wave-9-shop-and-places.md` (minor). With waves 7 and 8's minor changesets, the version is still
  **0.4.0 → 0.5.0**: Version PR #9 now ships waves 7, 8 and 9. All of wave 9 is additive; nothing
  is renamed or removed.
- `wave-9` is a fast-forward of `main` and `origin/main` (`c917486`): 16 commits, plus this state
  commit. Merged and pushed on the owner's word ("Yes, merge and push", 2026-12-21). CI and Release
  run; Release updates PR #9.
- **Publishing 0.5.0 is merging PR #9**, a separate decision for the owner. Release then publishes
  through trusted publishing with provenance.

## Rollback
- **Before publishing:** npm stays at 0.4.0. A revert of the wave on `main` drops its changeset from
  PR #9.
- **After 0.5.0:** `npm deprecate @emilirgi/ui@0.5.0` with a reason, and fix forward with a patch.
- Existing parts keep their props and geometry (510 views identical to `main` at 100% and 200%
  text). The only edits to older parts: the inspector's label fill (wording identical) and
  NumberField exporting `stepStyles`. Going back needs no migration for an app that doesn't use the
  new parts.
