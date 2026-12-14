# Handoff

**From:** DevOps and SRE (wave 6 ready) · **To:** the owner

- **Wave 6 is built, verified and documented** on branch `wave-6` (fast-forward of `origin/main`).
  Release path and rollback: `decisions/devops/wave-6.md`; budgets and runbook:
  `decisions/sre/wave-6.md`.
- **Waiting on the owner:** (1) merge `wave-6` into `main` and push, which updates Version PR #7;
  (2) separately, publish 0.4.0 by merging #7.
- **Follow-up on record:** FAQ (wave 5) counts an AnnouncementBar's height twice on a jump
  (`decisions/qa/wave-6.md`, Known).
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.
