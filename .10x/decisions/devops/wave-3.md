# DevOps: wave-3

**Date:** 2026-12-13

## Pipeline
No workflow change. CI runs `check:full`, so the 15 new stories join the Storybook build and the
axe sweep, and the two new size lines join `npm run size`. The contrast step now checks pairs per
mode (`checkMode(vars, mode)`); `ui-contrast`, the bin apps run on their own brand, passes the mode
itself, so its command line is unchanged.

## Release
- `wave-3-variants.md` (minor): **0.2.0 → 0.3.0**.
- `wave-3` is a fast-forward of `main` (W0–W5 and the phase 4–6 state commits). `main` also has
  four unpushed commits (`61ca6ec`, `b5f7846`, `5fd0d18`, `660f5cf`: the spec and phases 1–3) that
  go up with it.
- Same path as 0.2.0 (ADR-011): with the owner's word, fast-forward `main` to `wave-3` and push
  → the Release workflow opens "Version packages" (0.3.0) → merging that publishes with
  provenance, no token. The registry can lag the run by about two minutes.

## Rollback
Before publishing: don't merge the Version PR; npm stays at 0.2.0. After: `npm deprecate
@emilirgi/ui@0.3.0` with a reason and fix forward with a patch changeset. Wave 3 renames and
removes nothing; going back to 0.2.0 needs no migration in an app that doesn't use the new props
or parts. Two changes reach every app on upgrade, both checked: a `filled` card did not exist
before, and a SideNav row with a badge now reads "Orders 3" instead of "Orders3".

## How 0.3.0 shipped (2026-12-13)
- With the owner's word, `main` was fast-forwarded to `wave-3` and pushed (`f46a10d..07a9005`, 13
  commits with the four planning commits); CI and Release green. Release opened "Version packages"
  (#6): version and changelog only.
- The owner approved the publish; #6 was squash-merged (`26303f7`). Release run 49136747653 ran
  `npm run check`, then published **0.3.0** through trusted publishing (no token), created tag
  `v0.3.0` and its GitHub release. CI on `26303f7` green.
- The registry listed 0.3.0 as `latest` about 160 seconds after the run ended, with provenance
  attached (`https://slsa.dev/provenance/v1`).
