# Handoff

**From:** DevOps and SRE (wave 5 delivery notes) · **To:** the owner, then wave 6

- **Wave 5 is built and verified** on branch `wave-5`: 12 commits ahead of `origin/main`, the four
  planning commits included. Release path and rollback: `decisions/devops/wave-5.md`; budgets and
  runbook: `decisions/sre/wave-5.md`.
- **Waiting on the owner:** whether to fast-forward `main` to `wave-5` and push. Release then
  updates the Version PR (#7). **Do not merge #7 or publish** before wave 6.
- **Wave 6 next:** brainstorm, spec and phases 1–6 as for waves 4 and 5. `/site` has 2.52 kB left
  under its 52 kB limit, and raising it again is the owner's decision.
- **Still open for the owner:** delete the `NPM_TOKEN` secret and its npm token.
