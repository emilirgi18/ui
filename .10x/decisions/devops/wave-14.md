# DevOps: wave-14

**Date:** 2026-12-25

## Pipeline

No change to the workflows. Five new stories join the Storybook build and CI's story sweep (PageTop
with and without a trail; PeopleRow without photos and with some; LogoRow names): 300 stories in
light and dark. No size limit was raised: `/site` is 108.89 of 109 kB and the app set 243.56 of
244 kB, so the next part added to `/site` needs a limit raised by the owner or a trim.
`npm run check` is green locally (1076 tests).

## Release

- Five changesets: four minor (the dark ground, touch sizes, forms posting without a script,
  server-passable parts) and one patch (focus clear of the fixed header). With waves 7–13 the
  version is still **0.4.0 → 0.5.0**: Version PR #9 now ships waves 7–14. Everything is additive;
  the dark theme's colours change, the light theme's do not.
- Pushed on the owner's word ("Yes, push both", 2026-12-25), in two steps:
  1. `main` with the radio and touch fix: `c1ae5d9..0ba59bc`;
  2. `main` fast-forwarded to `wave-14` and pushed: `0ba59bc..95b7f4c` (8 commits).
- CI and Release were running on both pushes at the one look taken; Release updates PR #9.
- **Publishing 0.5.0 is merging PR #9**, a separate decision for the owner. Release then publishes
  through trusted publishing with provenance.

## Rollback

- **Before publishing:** npm stays at 0.4.0. Reverting `0ba59bc..95b7f4c` on `main` drops the wave
  and its changesets from PR #9; the dark colours are one file (`src/styles/tokens.css`).
- **After 0.5.0:** `npm deprecate @emilirgi/ui@0.5.0` with a reason, and fix forward with a patch.
- Geometry against the old `main`: only the stories the wave meant to change moved
  (`decisions/qa/wave-14.md`).
