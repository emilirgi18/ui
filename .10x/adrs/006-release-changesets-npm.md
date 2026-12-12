# ADR-006: Release with Changesets and a GitHub Action, npm with provenance

**Status:** Accepted (version rule amended by ADR-008; "Secrets" superseded by ADR-011)
**Date:** 2026-12-11
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The package is public on npm as `@emilirgi/ui` (MIT). Releases must carry a changelog, follow
semver, and be reproducible from CI, not from a laptop.

## Decision
- **Changesets**: each PR that changes the package adds a changeset (`npx changeset`). On `main`,
  `changesets/action` opens or updates a "Version packages" PR; merging it publishes to npm with
  `--provenance` and `access: public`, and tags the release.
- **CI** (`.github/workflows/ci.yml`) on every PR and push: install with `npm ci`, `npm run check`
  (typecheck, lint, format check, unit tests, build, dist test, publint, attw, size-limit, contrast),
  build Storybook and run the real-browser a11y sweep.
- **Versions**: 0.x while v1 is built (minors may break, each said in its changeset); 1.0.0 after
  the portfolio runs on it. Supported: the latest minor only.
- **Secrets**: `NPM_TOKEN` (automation token) in the GitHub repo, created by the owner;
  `id-token: write` permission for provenance. Nothing else.
- **Before the scope exists**: `npm pack` and the install test in a scratch Next app stand in.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| semantic-release | Fully automatic from commit messages | Commit discipline becomes release logic; less readable changelog | Changesets' notes are written for users |
| Manual `npm publish` | Simple | Not reproducible, no provenance, easy to forget the changelog | Spec asks for CI publishing |
| GitHub Packages | Private-capable | Consumers need auth config | Owner chose public npm |

## Consequences
### Positive
- Every release has human-written notes and a provenance attestation.
### Negative
- One more file per PR (the changeset).
### Risks
- Token leak → automation token scoped to publish, stored only as a GitHub secret; revoke and rotate
  if exposed.

## Dependencies
- ADR-002 (build), ADR-005 (checks the pipeline runs).
