# Handoff

**From:** QA (release QA before 0.4.0) · **To:** the owner, then DevOps

- **Verdict:** pass after fixes. Read `decisions/qa/release-0-4-0.md`; results in
  `reviews/2026-12-15-qa-report.md`.
- **What changed:** the fixes are on branch `qa-release-0-4-0`, one commit per fix: the two forms,
  the closed menus, narrow phones, the README, the swap files. The story sweep has two new guards
  (`hidden-drawn`, `sideways-320`).
- **Waiting on the owner:** (1) merge `qa-release-0-4-0` into `main` and push, which updates
  Version PR #7 with three more changesets; (2) separately, publish 0.4.0 by merging #7.
- **Design notes, the owner's call:** six, in the decisions file (short sections, the article's
  empty middle, the case head on phones, the header scrim, story pictures, mixed name links).
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.

## History

### 2026-12-14: DevOps and SRE (wave 6 ready) → the owner
**From:** DevOps and SRE (wave 6 ready) · **To:** the owner

- **Wave 6 is built, verified and documented** on branch `wave-6` (fast-forward of `origin/main`).
  Release path and rollback: `decisions/devops/wave-6.md`; budgets and runbook:
  `decisions/sre/wave-6.md`.
- **Waiting on the owner:** (1) merge `wave-6` into `main` and push, which updates Version PR #7;
  (2) separately, publish 0.4.0 by merging #7.
- **Follow-up on record:** FAQ (wave 5) counts an AnnouncementBar's height twice on a jump
  (`decisions/qa/wave-6.md`, Known).
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.
