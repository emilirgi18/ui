# Handoff

**From:** DevOps (0.2.0 released) · **To:** the owner, and whoever starts the next wave

- **0.2.0 is on npm** as `latest`, published by the Release workflow through trusted publishing with
  provenance; `main` is at `v0.2.0` plus this state commit.
- **Releasing from now on:** add a changeset with the change, merge to `main`, merge the "Version
  packages" PR. No token or passkey is involved.
- **Open owner action:** delete the `NPM_TOKEN` repository secret and its npm token; nothing uses
  them.
- **Runbooks:** `decisions/sre/` (`wave-2.md` has the newest entries).
