# DevOps: wave-2

**Date:** 2026-12-12

## Pipeline
No workflow change. CI runs `check:full`, so the new stories join the build and the axe sweep, and
the three new size lines join `npm run size`. The sweep now names a story that renders nothing.

## Release
- `focus-ring-visible.md` (patch) and `wave-2.md` (minor) fold into one bump: **0.1.0 → 0.2.0**.
- `wave-2` is a fast-forward of `main` (17 commits). `main` also has two unpushed commits
  (`a15ba74`, `fb84a10`) that go up with it.
- **First release through trusted publishing (ADR-011):** push `main` (or merge a pull request from
  `wave-2`) → the Release workflow opens "Version packages" (0.2.0) → merging that publishes with
  provenance, no token. If npm refuses, publish by hand with the passkey and run the trust check.
- After 0.2.0 is out from Actions: delete the `NPM_TOKEN` secret and its npm token (owner's call).

## Rollback
Before publishing: don't merge; `main` stays at 0.1.0. After: `npm deprecate @emilirgi/ui@0.2.0`
with a reason and fix forward with a patch changeset; wave 2 renames and removes nothing, so going
back to 0.1.0 needs no migration (only the focus-ring fix is lost).

## How 0.2.0 shipped (2026-12-12)
- `wave-2` fast-forwarded into `main` and pushed with the owner's go-ahead (`802a400..c9df1b2`);
  CI and Release green. Release opened "Version packages" (#5): version and changelog only.
- The owner approved the publish; #5 was squash-merged (`633b0fa`). The Release run (48977525293)
  ran `npm run check`, then published **0.2.0** through trusted publishing: no token, provenance
  attached (`https://slsa.dev/provenance/v1`), tag `v0.2.0` and a GitHub release created.
- The registry showed 0.2.0 about two minutes after the run said it was published; `npm view`
  before then still answers 0.1.0. Wait before calling a release missing.

