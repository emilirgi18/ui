# Handoff

**From:** DevOps and SRE (wave 1, Phase 6) · **To:** the owner

- **State:** wave 1 is done on branch `wave-1` (12 commits ahead of `main`, fast-forward). Nothing is
  pushed or published.
- **Next, the owner's call:** merge `wave-1` (a pull request once the GitHub repository exists, or
  `git merge --ff-only wave-1` locally), then the v1 owner setup and the first publish, which now
  carries v1 and wave 1 together as 0.1.0. Steps: `decisions/devops/wave-1.md`, then
  `decisions/devops/ui-package.md`.
- **Runbook:** `decisions/sre/ui-package.md` plus the wave 1 additions in `decisions/sre/wave-1.md`.
  No dashboards: CI, Dependabot and issues are the signals.
- **Waves 2 and 3** from the proposal are not started; each needs its own spec.
