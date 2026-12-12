# Handoff

**From:** QA and Security (wave 2 verified) · **To:** DevOps and SRE

- **Release readiness:** ready. QA pass (`reviews/2026-12-12-wave-2-qa-report.md`), security pass
  after one fix (`reviews/2026-12-12-wave-2-security-review.md`). `check:full` green.
- **Release shape:** two changesets, `focus-ring-visible.md` (patch) and `wave-2.md` (minor):
  one bump to 0.2.0. `wave-2` is a fast-forward of `main`.
- **First release through trusted publishing:** `release.yml` has no token; npm trusts it (trust
  check passed). If the publish step fails, publish by hand with the passkey.
- **Unpushed on main:** `a15ba74` (trust check recorded) and `fb84a10` (wave 2 spec) go up with the
  merge.
- **Runbook material:** palette shortcut, ActionBar visibility, Hours' status line, CSP hidden inputs.
