# Handoff

**From:** DevOps and SRE (wave 3 delivery) · **To:** the owner

- **Wave 3 is ready to release as 0.3.0** from branch `wave-3`: `check:full` green (217 tests; axe
  89 stories × 2 themes, 0 violations), geometry against `main` unchanged, QA and security pass.
- **Release (owner's word needed at each step):** fast-forward `main` to `wave-3` and push (this
  also pushes four local state commits on `main`) → the Release workflow opens "Version packages"
  (0.3.0) → merging it publishes through trusted publishing. Path and rollback:
  `decisions/devops/wave-3.md`.
- **Runbook:** `decisions/sre/wave-3.md` (folding menu, strip tooltips, SaveBar offset, filled
  look). Watch the app frame budget (2.19 kB left).
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.
- **Next waves (spec §6):** site-side variants, then dates and more forms.
