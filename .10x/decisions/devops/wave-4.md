# DevOps: wave-4

**Date:** 2026-12-14

## Pipeline
One fix: `scripts/a11y-stories.mjs` (the axe step of `check:full`, which CI runs) waited for every
finite animation before checking a story, and the see-through header's scroll-driven animations
only finish on scroll, so the step hung. Without the fix, CI would have stalled until the job's
timeout on the first push of wave 4. It now waits only for time-based animations, five seconds at
most. Otherwise unchanged: 23 new stories join the Storybook build and the sweep, and two new
size lines join `npm run size`.

## Release
- `wave-4-site-variants.md` (minor): **0.3.0 → 0.4.0**, shipped once after wave 6 (owner's choice:
  three waves, one release). Waves 5 and 6 add their own changesets; the Version PR gathers them.
- `wave-4` is a fast-forward of `main`: W0–W6 and the phase 4–6 state commits. `main` also has
  four unpushed commits (`a41cec4`, `ad01b92`, `35d064a`, `e438012`: the spec and phases 1–3) that
  go up with it.
- With the owner's word: fast-forward `main` to `wave-4` and push → CI and Release run → Release
  opens "Version packages" (0.4.0). **Leave that PR open** until wave 6 is merged; merging it
  publishes. Nothing is published from wave 4 alone.

## Rollback
Before publishing there is nothing to roll back: npm stays at 0.3.0, and a revert on `main` drops
the changeset from the Version PR. After 0.4.0: `npm deprecate @emilirgi/ui@0.4.0` with a reason
and fix forward with a patch changeset. Wave 4 renames and removes nothing; every default lays
out as in 0.3.0 (geometry checked), so going back needs no migration in an app that doesn't use
the new props or parts.
