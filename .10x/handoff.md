# Handoff

**From:** QA and Security (wave 4 verified) · **To:** DevOps and SRE

- **Verdicts:** QA pass (`reviews/2026-12-14-wave-4-qa-report.md`), security pass
  (`reviews/2026-12-14-wave-4-security-review.md`). 250 tests, a11y 0 violations, geometry same as
  0.3.0.
- **Release plan:** waves 4–6 ship together as 0.4.0. Merging `wave-4` into `main` and pushing runs
  CI and Release; Release opens the 0.4.0 Version PR, which stays open until wave 6. Merge and push
  only on the owner's word; no publish.
- **Owner action still open:** delete the `NPM_TOKEN` secret and its npm token.
