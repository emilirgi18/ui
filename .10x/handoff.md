# Handoff

**From:** QA and Security (wave 3 verification) · **To:** DevOps and SRE

- **Wave 3 is built and verified** on branch `wave-3`: W0–W5 committed, `check:full` green (217
  tests; axe 89 stories × 2 themes, 0 violations), geometry against `main` unchanged for all 74
  existing stories at 390, 820 and 1440. Reports: `reviews/2026-12-13-wave-3-qa-report.md`,
  `reviews/2026-12-13-wave-3-security-review.md`.
- **Release:** a minor changeset (`.changeset/wave-3-variants.md`) gives 0.3.0 through the same
  Version PR and trusted publishing as 0.2.0. Nothing is pushed: merging `wave-3` into `main`,
  pushing, and merging the Version PR wait for the owner's word. `main` also carries four local
  state commits (spec and phases 1–3) that go up with the merge.
- **Watch:** the app frame budget has 2.19 kB left (62.81 of 65 kB); `AnchoredTooltip`'s React Aria
  workaround to recheck on the next React Aria upgrade.
