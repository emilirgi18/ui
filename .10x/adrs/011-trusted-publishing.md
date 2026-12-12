# ADR-011: Publish through npm trusted publishing, not a token

**Status:** Accepted (supersedes ADR-006's "Secrets" line)
**Date:** 2026-12-12
**Feature:** ui-package (release)
**Author:** 10x-Team (DevOps + Security)

## Context
ADR-006 published from the Release workflow with `NPM_TOKEN`. On the first release npm refused
that: without 2FA on the account it answered 403, and with 2FA (a passkey; npm no longer accepts
authenticator-app codes) the token got EOTP, because it does not bypass 2FA. npm is restricting
bypass-2FA tokens for publishing. 0.1.0 was therefore published by hand, approved with the owner's
passkey, without provenance.

## Decision
- The Release workflow publishes through **npm trusted publishing**: npm trusts the run's GitHub
  OIDC identity for `emilirgi18/ui`, workflow `release.yml`, configured once in the package's settings
  on npmjs.com. No npm token exists anywhere.
- The job keeps `id-token: write`, installs npm `^11.5.1` before publishing (the first version that
  signs in through OIDC; Node 22 ships npm 10), and sets no `registry-url` in setup-node, so no
  placeholder token reaches npm's config. `changesets/action` v1.9.0 sees no `NPM_TOKEN` and the
  OIDC variables, writes no `.npmrc` and leaves sign-in to npm.
- Provenance comes with trusted publishing, so every release from 0.1.1 on carries it again.
- Once a release has gone out this way, the `NPM_TOKEN` secret and its npm token are deleted.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A granular token with "bypass 2FA" | One secret, works with today's workflow | Long-lived write credential; npm is restricting these for publishing | Already refused once; being phased out |
| Manual publish with the passkey every time | No CI setup | No provenance, easy to forget, needs the owner at a terminal | Fine as the fallback, not the rule |
| npm staged publishing (CI uploads, a human approves) | Keeps a person in the loop | Needs npm 11.15+ and an approval per release | Trusted publishing alone meets the spec; can be added later |

## Consequences
### Positive
- No secret to leak or rotate; releases are tied to this repository and workflow; provenance is back.
### Negative
- The npm setting is one more thing only the owner can change; renaming `release.yml` breaks it.
- `npm install -g npm@^11.5.1` takes the newest npm 11 at release time (not pinned).
### Risks
- If trusted publishing fails, the release job fails with nothing published; fall back to a manual
  publish approved with the passkey (`npm publish --provenance=false`) and fix the setting.

## Dependencies
- ADR-006 (Changesets flow, unchanged otherwise).
